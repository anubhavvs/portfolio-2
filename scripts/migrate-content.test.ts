import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildMutations,
  legacyContentSchema,
  markdownToPortableText,
} from './migrate-content.ts';
import legacyContent from './fixtures/legacy-content.json';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

describe('buildMutations (dry-run transform)', () => {
  const mutations = buildMutations(legacyContentSchema.parse(legacyContent));
  const docs = mutations.map(m => m.createOrReplace);

  it('covers exactly 1 siteSettings, 1 profile, 1 contactPage, 6 projects, 4 experience entries, 1 post', () => {
    expect(mutations).toHaveLength(14);
    const counts = docs.reduce<Record<string, number>>((acc, doc) => {
      acc[doc._type] = (acc[doc._type] ?? 0) + 1;
      return acc;
    }, {});
    expect(counts).toEqual({
      siteSettings: 1,
      profile: 1,
      contactPage: 1,
      project: 6,
      experience: 4,
      post: 1,
    });
  });

  it('uses the stable IDs', () => {
    expect(docs.map(doc => doc._id)).toEqual([
      'siteSettings',
      'profile',
      'contactPage',
      'project-covid-store',
      'project-netflix-clone',
      'project-tellygram',
      'project-techhub-app',
      'project-comunica-demo',
      'project-pv-output-estimator',
      'experience-associate-software-engineer-webfleet',
      'experience-software-engineering-intern-webfleet',
      'experience-research-assistant-tu-chemnitz',
      'experience-full-stack-web-developer-tvast',
      'post-first-blog',
    ]);
  });

  it('uses deterministic keys for navigation, socials and Portable Text', () => {
    const siteSettings = docs[0];
    expect(
      (siteSettings?.navigation as Array<{ _key: string }>).map(
        item => item._key
      )
    ).toEqual(['nav-1', 'nav-2', 'nav-3', 'nav-4', 'nav-5']);
    expect(
      (siteSettings?.socials as Array<{ _key: string }>).map(item => item._key)
    ).toEqual(['social-1', 'social-2']);

    const post = docs.at(-1);
    const body = post?.body as Array<{
      _key: string;
      _type: string;
      children: Array<{ _key: string; text: string }>;
    }>;
    expect(body.map(block => block._key)).toEqual(['block-1']);
    expect(body[0]?.children[0]?._key).toBe('span-2');
    expect(body[0]?.children[0]?.text).toBe(
      "I updated my portfolio and added blog section. This is my first blog. I'm pretty excited."
    );
  });

  it('serializes images as contentImage objects with url and alt', () => {
    const profile = docs[1];
    expect(profile?.image).toEqual({
      _type: 'contentImage',
      url: '/picture/me.jpg',
      alt: 'Anubhav Saha',
    });
    const contactPage = docs[2];
    expect(contactPage).not.toHaveProperty('email');
  });
});

describe('markdownToPortableText', () => {
  it('converts paragraphs, headings, bullets and fenced code', () => {
    const blocks = JSON.parse(
      JSON.stringify(
        markdownToPortableText(
          '# Title\n\nIntro paragraph.\n\n- one\n- two\n\n```js\nconst a = 1;\n```'
        )
      )
    ) as Array<Record<string, unknown>>;
    expect(
      blocks.map(block =>
        block._type === 'codeBlock' ? 'codeBlock' : block.style
      )
    ).toEqual(['h2', 'normal', 'normal', 'normal', 'codeBlock']);
    expect((blocks[0]?.children as Array<{ text: string }>)?.[0]?.text).toBe(
      'Title'
    );
    expect(blocks[2]?.listItem).toBe('bullet');
    expect((blocks[2]?.children as Array<{ text: string }>)?.[0]?.text).toBe(
      'one'
    );
    expect(blocks[4]).toEqual({
      _type: 'codeBlock',
      _key: 'block-9',
      code: 'const a = 1;',
      language: 'js',
    });
  });
});

describe('migrate-content CLI (--dry-run)', () => {
  const run = () =>
    spawnSync(
      process.execPath,
      [path.join(repoRoot, 'scripts/migrate-content.ts'), '--dry-run'],
      { cwd: repoRoot, encoding: 'buffer' }
    );

  it('is byte-identical across two runs', () => {
    const first = run();
    const second = run();
    expect(first.status).toBe(0);
    expect(second.status).toBe(0);
    expect(first.stdout.equals(second.stdout)).toBe(true);
  });

  it('fails clearly without credentials in live mode', () => {
    const result = spawnSync(
      process.execPath,
      [path.join(repoRoot, 'scripts/migrate-content.ts')],
      {
        cwd: repoRoot,
        encoding: 'utf8',
        env: { ...process.env, SANITY_STUDIO_PROJECT_ID: undefined },
      }
    );
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('SANITY_API_WRITE_TOKEN');
  });
});
