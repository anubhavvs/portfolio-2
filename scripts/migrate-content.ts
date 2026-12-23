#!/usr/bin/env node
/**
 * One-shot migration: reads scripts/fixtures/legacy-content.json and produces
 * deterministic createOrReplace mutations for the Sanity Content Lake.
 *
 *   --dry-run   Print the mutation JSON to stdout. No network, no env needed.
 *   (live)      Requires SANITY_STUDIO_PROJECT_ID, SANITY_STUDIO_DATASET and
 *               SANITY_API_WRITE_TOKEN; applies via @sanity/client mutate().
 *
 * Repeated runs (dry-run output or applied documents) are byte-identical.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { z } from 'zod';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);
const LEGACY_FIXTURE = path.join(
  repoRoot,
  'scripts/fixtures/legacy-content.json'
);

const legacyImageSchema = z.looseObject({
  url: z.string().min(1),
  alt: z.string().min(1),
});

export const legacyContentSchema = z.looseObject({
  siteSettings: z.looseObject({
    siteName: z.string().min(1),
    metaDescription: z.string().min(1),
    navigation: z.array(
      z.looseObject({ label: z.string().min(1), path: z.string().min(1) })
    ),
    socials: z.array(
      z.looseObject({
        platform: z.enum(['github', 'linkedin']),
        label: z.string().min(1),
        url: z.url(),
      })
    ),
  }),
  profile: z.looseObject({
    image: legacyImageSchema,
    skills: z.array(z.string().min(1)),
    specialization: z.string().min(1),
    title: z.string().min(1),
    bio: z.string().min(1),
  }),
  contact: z.looseObject({
    image: legacyImageSchema,
    body: z.string().min(1),
    email: z.email(),
  }),
  projects: z.array(
    z.looseObject({
      id: z.string().min(1),
      order: z.number().int(),
      name: z.string().min(1),
      image: legacyImageSchema,
      description: z.string().min(1),
      link: z.url(),
      type: z.string().optional(),
    })
  ),
  experience: z.array(
    z.looseObject({
      id: z.string().min(1),
      order: z.number().int(),
      role: z.string().min(1),
      company: z.string().min(1),
      start: z.string().optional(),
      end: z.string().min(1),
      location: z.string().optional(),
      url: z.url().optional(),
      tags: z.array(z.string().min(1)).optional(),
    })
  ),
  posts: z.array(
    z.looseObject({
      id: z.string().min(1),
      title: z.string().min(1),
      slug: z.string().min(1),
      date: z.iso.datetime(),
      thumbnail: legacyImageSchema.optional(),
      credit: z.string().optional(),
      tags: z.array(z.string().min(1)),
      bodyMarkdown: z.string(),
    })
  ),
});

export type LegacyContent = z.infer<typeof legacyContentSchema>;

type SanityDocument = {
  _id: string;
  _type: string;
  [key: string]: unknown;
};

type Mutation = { createOrReplace: SanityDocument };

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function contentImage(url: string, alt: string): Record<string, unknown> {
  return { _type: 'contentImage', url, alt };
}

function optionalCredit(credit: string | undefined): Record<string, unknown> {
  return credit === undefined ? {} : { credit };
}

export type ParagraphBlock = {
  _type: 'block';
  _key: string;
  style: string;
  markDefs: unknown[];
  children: Array<{
    _type: 'span';
    _key: string;
    text: string;
    marks: string[];
  }>;
  listItem?: string;
  level?: number;
};

export type CodeBlock = {
  _type: 'codeBlock';
  _key: string;
  code: string;
  language?: string;
};

export type PostBodyBlock = ParagraphBlock | CodeBlock;

/**
 * Converts a small markdown subset into Portable Text blocks with
 * deterministic keys: paragraphs, # headings (h2-h4), `-`/`*` bullets and
 * ``` fenced code blocks. Each non-empty plain line is one paragraph.
 */
export function markdownToPortableText(markdown: string): PostBodyBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: PostBodyBlock[] = [];
  let blockKey = 0;
  let index = 0;

  const nextKey = (kind: string) => `${kind}-${++blockKey}`;
  const textBlock = (
    text: string,
    extra: { style?: string; listItem?: string; level?: number } = {}
  ): ParagraphBlock => {
    const key = nextKey('block');
    const spanKey = nextKey('span');
    return {
      _type: 'block',
      _key: key,
      style: extra.style ?? 'normal',
      markDefs: [],
      ...(extra.listItem === undefined ? {} : { listItem: extra.listItem }),
      ...(extra.level === undefined ? {} : { level: extra.level }),
      children: [{ _type: 'span', _key: spanKey, text, marks: [] }],
    };
  };

  while (index < lines.length) {
    const line = lines[index] ?? '';
    if (line.trim() === '') {
      index++;
      continue;
    }
    if (line.startsWith('```')) {
      const language = line.slice(3).trim();
      const code: string[] = [];
      index++;
      while (index < lines.length && !(lines[index] ?? '').startsWith('```')) {
        code.push(lines[index] ?? '');
        index++;
      }
      index++; // closing fence
      blocks.push({
        _type: 'codeBlock',
        _key: nextKey('block'),
        code: code.join('\n'),
        ...(language === '' ? {} : { language }),
      });
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1]?.length ?? 1;
      const style = level === 1 ? 'h2' : `h${Math.min(level, 4)}`;
      blocks.push(textBlock(heading[2] ?? '', { style }));
      index++;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      blocks.push(
        textBlock(line.replace(/^\s*[-*]\s+/, ''), {
          listItem: 'bullet',
          level: 1,
        })
      );
      index++;
      continue;
    }
    blocks.push(textBlock(line));
    index++;
  }
  return blocks;
}

export function buildMutations(legacy: LegacyContent): Mutation[] {
  const mutations: Mutation[] = [];

  mutations.push({
    createOrReplace: {
      _id: 'siteSettings',
      _type: 'siteSettings',
      siteName: legacy.siteSettings.siteName,
      metaDescription: legacy.siteSettings.metaDescription,
      navigation: legacy.siteSettings.navigation.map((item, index) => ({
        _key: `nav-${index + 1}`,
        _type: 'navItem',
        label: item.label,
        path: item.path,
      })),
      socials: legacy.siteSettings.socials.map((item, index) => ({
        _key: `social-${index + 1}`,
        _type: 'social',
        platform: item.platform,
        label: item.label,
        url: item.url,
      })),
    },
  });

  mutations.push({
    createOrReplace: {
      _id: 'profile',
      _type: 'profile',
      image: contentImage(legacy.profile.image.url, legacy.profile.image.alt),
      skills: legacy.profile.skills,
      specialization: legacy.profile.specialization,
      title: legacy.profile.title,
      bio: legacy.profile.bio,
    },
  });

  mutations.push({
    createOrReplace: {
      _id: 'contactPage',
      _type: 'contactPage',
      image: contentImage(legacy.contact.image.url, legacy.contact.image.alt),
      body: legacy.contact.body,
      email: legacy.contact.email,
    },
  });

  for (const project of legacy.projects) {
    mutations.push({
      createOrReplace: {
        _id: project.id,
        _type: 'project',
        order: project.order,
        name: project.name,
        image: contentImage(project.image.url, project.image.alt),
        description: project.description,
        link: project.link,
        ...(project.type === undefined ? {} : { type: project.type }),
      },
    });
  }

  for (const entry of legacy.experience) {
    mutations.push({
      createOrReplace: {
        _id: entry.id,
        _type: 'experience',
        order: entry.order,
        role: entry.role,
        company: entry.company,
        ...(entry.start === undefined ? {} : { start: entry.start }),
        end: entry.end,
        ...(entry.location === undefined ? {} : { location: entry.location }),
        ...(entry.url === undefined ? {} : { url: entry.url }),
        ...(entry.tags === undefined ? {} : { tags: entry.tags }),
      },
    });
  }

  for (const post of legacy.posts) {
    mutations.push({
      createOrReplace: {
        _id: post.id,
        _type: 'post',
        title: post.title,
        slug: { _type: 'slug', current: post.slug },
        date: post.date,
        ...(post.thumbnail === undefined
          ? {}
          : {
              thumbnail: contentImage(post.thumbnail.url, post.thumbnail.alt),
            }),
        ...optionalCredit(post.credit),
        tags: post.tags,
        body: markdownToPortableText(post.bodyMarkdown),
      },
    });
  }

  return mutations;
}

function readLegacy(): LegacyContent {
  if (!existsSync(LEGACY_FIXTURE)) {
    fail(`Legacy content fixture not found: ${LEGACY_FIXTURE}`);
  }
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(readFileSync(LEGACY_FIXTURE, 'utf8'));
  } catch (error) {
    fail(`Legacy content fixture is not valid JSON: ${String(error)}`);
  }
  const result = legacyContentSchema.safeParse(parsedJson);
  if (!result.success) {
    fail(
      `Legacy content fixture is invalid:\n` +
        result.error.issues
          .map(issue => {
            const fieldPath =
              issue.path.length > 0 ? issue.path.join('.') : '(root)';
            return `${fieldPath}: ${issue.message}`;
          })
          .join('\n')
    );
  }
  return result.data;
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { 'dry-run': { type: 'boolean', default: false } },
  });

  const mutations = buildMutations(readLegacy());
  const serialized = `${JSON.stringify(mutations, null, 2)}\n`;

  if (values['dry-run']) {
    process.stdout.write(serialized);
    return;
  }

  const missing = [
    'SANITY_STUDIO_PROJECT_ID',
    'SANITY_STUDIO_DATASET',
    'SANITY_API_WRITE_TOKEN',
  ].filter(name => !process.env[name]);

  if (missing.length > 0) {
    fail(
      `Missing required environment variable(s): ${missing.join(', ')}.` +
        '\nSet them (see .env.example) or run with --dry-run.'
    );
  }

  const { createClient } = await import('@sanity/client');
  const client = createClient({
    projectId: process.env['SANITY_STUDIO_PROJECT_ID'] ?? '',
    dataset: process.env['SANITY_STUDIO_DATASET'] ?? '',
    apiVersion: '2026-05-15',
    useCdn: false,
    token: process.env['SANITY_API_WRITE_TOKEN'],
  });
  await client.mutate(mutations);
  console.log(`Applied ${mutations.length} createOrReplace mutations.`);
}

if (import.meta.main) {
  await main();
}
