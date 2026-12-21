import { expect, test } from 'vitest';
import experience from './experience.js';

const { parseExperience } = experience;

test('parses multiple experience entries in file order', () => {
  const entries = parseExperience(`
---
role: Senior Engineer
company: Acme
period: 2024 — Present
location: Berlin
url: https://example.com
tags: React, TypeScript, Node.js
---

Led the frontend platform.

- Built shared components.
- Improved accessibility.

---
role: Engineer
company: Example Co
period: 2021 — 2024
---

Delivered customer-facing features.
`);

  expect(entries).toEqual([
    {
      role: 'Senior Engineer',
      company: 'Acme',
      period: '2024 — Present',
      location: 'Berlin',
      url: 'https://example.com',
      tags: ['React', 'TypeScript', 'Node.js'],
      description:
        'Led the frontend platform.\n\n- Built shared components.\n- Improved accessibility.',
    },
    {
      role: 'Engineer',
      company: 'Example Co',
      period: '2021 — 2024',
      description: 'Delivered customer-facing features.',
    },
  ]);
});

test('rejects entries missing required fields', () => {
  expect(() =>
    parseExperience(`
---
role: Engineer
period: 2024
---
`)
  ).toThrow('missing required field(s): company');
});

test('rejects an unclosed metadata block', () => {
  expect(() =>
    parseExperience(`
---
role: Engineer
company: Acme
`)
  ).toThrow('not closed');
});
