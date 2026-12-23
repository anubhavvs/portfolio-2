import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSiteContentSchema } from '../src/content/schema.ts';
import sanityResponse from './fixtures/sanity-response.json';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

const fixturePath = (...parts: string[]) =>
  path.join(repoRoot, 'scripts', 'fixtures', ...parts);

describe('createSiteContentSchema (fixture transform)', () => {
  const result = createSiteContentSchema().safeParse(sanityResponse);

  it('parses the sanity-response fixture', () => {
    expect(result.success).toBe(true);
  });

  it('normalizes counts and image URLs', () => {
    if (!result.success) throw new Error('fixture should parse');
    const content = result.data;
    expect(content.projects).toHaveLength(6);
    expect(content.experience).toHaveLength(4);
    expect(content.posts).toHaveLength(1);
    expect(content.profile.image).toEqual({
      src: '/picture/me.jpg',
      alt: 'Anubhav Saha',
    });
    expect(content.contact.image.alt).toBe('anubhav saha');
    expect(content.posts[0]?.thumbnail?.src).toBe(
      'https://live.staticflickr.com/65535/50575257493_f31c6e400f_o.jpg'
    );
    expect(content.posts[0]?.thumbnail?.alt).toBe('My first Portfolio');
  });

  it('sorts projects and experience by order ascending, posts by date descending', () => {
    if (!result.success) throw new Error('fixture should parse');
    expect(result.data.projects.map(p => p.order)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(result.data.experience.map(e => e.order)).toEqual([1, 2, 3, 4]);
    expect(result.data.posts.map(p => p.date)).toEqual([
      '2020-11-07T23:00:00.600Z',
    ]);
  });

  it('strips Sanity internal keys and brands the site as Anubhav Saha', () => {
    if (!result.success) throw new Error('fixture should parse');
    const content = JSON.parse(JSON.stringify(result.data));
    expect(content.siteSettings.siteName).toBe('Anubhav Saha');
    for (const section of [
      content.siteSettings,
      content.profile,
      content.contact,
      ...content.siteSettings.navigation,
      ...content.siteSettings.socials,
    ]) {
      for (const key of Object.keys(section)) {
        expect(key.startsWith('_')).toBe(false);
      }
    }
  });

  it('resolves uploaded image blocks in post bodies via resolveAssetUrl', () => {
    const resolveAssetUrl = (ref: string) =>
      `https://cdn.example.org/${ref}?w=1200&auto=format`;
    const raw = JSON.parse(JSON.stringify(sanityResponse)) as {
      posts: Array<Record<string, unknown>>;
    };
    const body = raw.posts[0]?.body as Array<Record<string, unknown>>;
    body.splice(1, 0, {
      _type: 'image',
      _key: 'image-1',
      asset: { _type: 'reference', _ref: 'image-abc123-400x300-jpg' },
      alt: 'a diagram',
    });
    const parsed = createSiteContentSchema({ resolveAssetUrl }).safeParse(raw);
    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error('raw content should parse');
    const bodyBlocks = JSON.parse(
      JSON.stringify(parsed.data.posts[0]?.body)
    ) as Array<Record<string, unknown>>;
    expect(bodyBlocks[1]?.url).toBe(
      'https://cdn.example.org/image-abc123-400x300-jpg?w=1200&auto=format'
    );
    expect('children' in bodyBlocks[1]).toBe(false);
    expect(bodyBlocks[0]?.url).toBeUndefined();
    expect(bodyBlocks[2]?.url).toBeUndefined();
  });
});

describe('fetch-content CLI (--fixture)', () => {
  const run = (args: string[], cwd: string) =>
    spawnSync(
      process.execPath,
      [path.join(repoRoot, 'scripts/fetch-content.ts'), ...args],
      {
        cwd,
        encoding: 'utf8',
      }
    );

  it('writes a valid snapshot to --output', () => {
    const tmp = mkdtempSync(path.join(repoRoot, '.tmp-test-'));
    const out = path.join(tmp, 'content.json');
    const runResult = run(
      ['--fixture', fixturePath('sanity-response.json'), '--output', out],
      tmp
    );
    try {
      expect(runResult.status).toBe(0);
      const written = JSON.parse(readFileSync(out, 'utf8'));
      expect(written.projects).toHaveLength(6);
      expect(written.contact.email).toBe('anubhavvsaha2001@gmail.com');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('fails with the field path for malformed content', () => {
    const tmp = mkdtempSync(path.join(repoRoot, '.tmp-test-'));
    const out = path.join(tmp, 'content.json');
    const runResult = run(
      [
        '--fixture',
        fixturePath('malformed-sanity-response.json'),
        '--output',
        out,
      ],
      tmp
    );
    try {
      expect(runResult.status).not.toBe(0);
      expect(runResult.stderr).toContain('profile.title');
      expect(existsSync(out)).toBe(false);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
