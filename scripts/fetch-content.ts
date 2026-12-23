#!/usr/bin/env node
/**
 * Fetches and validates site content from the Sanity Content Lake (or a local
 * fixture) and writes the normalized result to src/data/content.json.
 *
 * Modes:
 *   --fixture <path>        Transform a raw fixture file, no network or env.
 *   --output <path>         Override the default output (src/data/content.json).
 *   --allow-snapshot        When env is absent and the output snapshot exists,
 *                           warn and exit 0 without touching it; when env is
 *                           present, fetch live like usual.
 *
 * Live mode requires SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET.
 * Output is only written after the full payload validates.
 */
import { parseArgs } from 'node:util';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import {
  createSiteContentSchema,
  type SiteContent,
} from '../src/content/schema.ts';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);
const DEFAULT_OUTPUT = path.join(repoRoot, 'src/data/content.json');
const API_VERSION = '2026-05-15';

const QUERY = `{
  "siteSettings": *[_id == "siteSettings"][0],
  "profile": *[_id == "profile"][0],
  "contactPage": *[_id == "contactPage"][0],
  "projects": *[_type == "project"] | order(order asc),
  "experience": *[_type == "experience"] | order(order asc),
  "posts": *[_type == "post"] | order(date desc)
}`;

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function formatSchemaError(error: z.ZodError): string {
  return error.issues
    .map(issue => {
      const fieldPath = issue.path.length > 0 ? issue.path.join('.') : '(root)';
      return `${fieldPath}: ${issue.message}`;
    })
    .join('\n');
}

function countSummary(content: SiteContent): string {
  return [
    `${content.projects.length} projects`,
    `${content.experience.length} experience entries`,
    `${content.posts.length} posts`,
    `${content.siteSettings.navigation.length} navigation items`,
    `${content.siteSettings.socials.length} socials`,
  ].join(', ');
}

function writeOutput(outputPath: string, content: SiteContent): void {
  mkdirSync(path.dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(content, null, 2)}\n`);
}

async function fetchLive(projectId: string, dataset: string): Promise<unknown> {
  const client = createClient({
    projectId,
    dataset,
    apiVersion: API_VERSION,
    perspective: 'published',
    useCdn: false,
  });
  return client.fetch(QUERY);
}

function parse(raw: unknown): SiteContent {
  const schema = createSiteContentSchema({
    resolveAssetUrl: ref => {
      const projectId = envProjectId();
      const dataset = envDataset();
      return createImageUrlBuilder({ projectId, dataset })
        .image(ref)
        .width(1200)
        .auto('format')
        .url();
    },
  });
  const result = schema.safeParse(raw);
  if (!result.success) {
    fail(`Content validation failed:\n${formatSchemaError(result.error)}`);
  }
  return result.data;
}

function envProjectId(): string {
  const value = process.env['SANITY_STUDIO_PROJECT_ID'];
  if (!value) {
    fail('Missing SANITY_STUDIO_PROJECT_ID in the environment.');
  }
  return value;
}

function envDataset(): string {
  const value = process.env['SANITY_STUDIO_DATASET'];
  if (!value) {
    fail('Missing SANITY_STUDIO_DATASET in the environment.');
  }
  return value;
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      fixture: { type: 'string' },
      output: { type: 'string' },
      'allow-snapshot': { type: 'boolean', default: false },
    },
  });

  const outputPath = values.output
    ? path.resolve(values.output)
    : DEFAULT_OUTPUT;

  if (values.fixture) {
    const fixturePath = path.resolve(values.fixture);
    if (!existsSync(fixturePath)) {
      fail(`Fixture file not found: ${fixturePath}`);
    }
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(fixturePath, 'utf8'));
    } catch (error) {
      fail(`Fixture file is not valid JSON: ${String(error)}`);
    }
    const content = parse(raw);
    writeOutput(outputPath, content);
    console.log(
      `Wrote ${path.relative(repoRoot, outputPath)}: ${countSummary(content)}`
    );
    return;
  }

  const hasEnv =
    Boolean(process.env['SANITY_STUDIO_PROJECT_ID']) &&
    Boolean(process.env['SANITY_STUDIO_DATASET']);

  if (hasEnv) {
    const raw = await fetchLive(envProjectId(), envDataset());
    const content = parse(raw);
    writeOutput(outputPath, content);
    console.log(
      `Wrote ${path.relative(repoRoot, outputPath)}: ${countSummary(content)}`
    );
    return;
  }

  if (values['allow-snapshot']) {
    if (existsSync(outputPath)) {
      process.stderr.write(
        'SANITY_STUDIO_PROJECT_ID/SANITY_STUDIO_DATASET not set; keeping existing content snapshot.\n'
      );
      return;
    }
    fail(
      'No Sanity env and no existing content snapshot. Run with --fixture <path> to build one.'
    );
  }

  fail(
    'Nothing to do: provide --fixture <path>, set SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET, or pass --allow-snapshot.'
  );
}

await main();
