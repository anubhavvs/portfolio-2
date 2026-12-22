import { expect, test } from 'vitest';
import experience from './experience.js';

const { parseExperience } = experience;

test('parses multiple experience entries in file order', () => {
  const entries = parseExperience(`
---
role: Senior Engineer
company: Acme
start: 2024
end: Present
location: Berlin
url: https://example.com
tags: React, TypeScript, Node.js
---
---
role: Engineer
company: Example Co
start: 2021
end: 2024
---
`);

  expect(entries).toEqual([
    {
      role: 'Senior Engineer',
      company: 'Acme',
      start: '2024',
      end: 'Present',
      location: 'Berlin',
      url: 'https://example.com',
      tags: ['React', 'TypeScript', 'Node.js'],
    },
    {
      role: 'Engineer',
      company: 'Example Co',
      start: '2021',
      end: '2024',
    },
  ]);
});

test('rejects entries missing required fields', () => {
  expect(() =>
    parseExperience(`
---
role: Engineer
end: Present
---
`)
  ).toThrow('missing required field(s): company');
});

test('rejects description text outside the metadata block', () => {
  expect(() =>
    parseExperience(`
---
role: Engineer
company: Acme
start: 2024
end: Present
---
Some description text.
`)
  ).toThrow('must not contain description text');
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
