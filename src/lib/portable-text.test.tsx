import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { PortableTextContent } from './portable-text';
import { portableTextToPlainText } from './portable-text-plain';

const span = (key: string, text: string) => ({
  _type: 'span',
  _key: key,
  text,
  marks: [],
});

test('renders headings and paragraphs', () => {
  render(
    <PortableTextContent
      value={[
        {
          _type: 'block',
          _key: 'b1',
          style: 'h2',
          children: [span('s1', 'A Heading')],
          markDefs: [],
        },
        {
          _type: 'block',
          _key: 'b2',
          style: 'normal',
          children: [span('s2', 'A paragraph.')],
          markDefs: [],
        },
      ]}
    />
  );
  expect(
    screen.getByRole('heading', { level: 2, name: 'A Heading' })
  ).toBeInTheDocument();
  expect(screen.getByText('A paragraph.')).toBeInTheDocument();
});

test('renders link marks as anchors', () => {
  render(
    <PortableTextContent
      value={[
        {
          _type: 'block',
          _key: 'b1',
          style: 'normal',
          markDefs: [
            { _type: 'link', _key: 'l1', href: 'https://example.com' },
          ],
          children: [
            {
              _type: 'span',
              _key: 's1',
              text: 'A link',
              marks: ['l1'],
            },
          ],
        },
      ]}
    />
  );
  const link = screen.getByRole('link', { name: 'A link' });
  expect(link).toHaveAttribute('href', 'https://example.com');
});

test('renders code blocks with optional language', () => {
  render(
    <PortableTextContent
      value={[
        {
          _type: 'codeBlock',
          _key: 'c1',
          code: 'const a = 1;',
          language: 'ts',
        },
        { _type: 'codeBlock', _key: 'c2', code: 'plain' },
      ]}
    />
  );
  expect(screen.getByText('const a = 1;')).toHaveAttribute(
    'data-language',
    'ts'
  );
  expect(screen.getByText('plain')).not.toHaveAttribute('data-language');
});

test('renders body images with src and alt, skipping url-less images', () => {
  render(
    <PortableTextContent
      value={[
        {
          _type: 'image',
          _key: 'i1',
          url: 'https://example.com/a.png',
          alt: 'An image',
        },
        { _type: 'image', _key: 'i2', alt: 'no url' },
      ]}
    />
  );
  expect(screen.getByAltText('An image')).toHaveAttribute(
    'src',
    'https://example.com/a.png'
  );
  expect(screen.queryByAltText('no url')).not.toBeInTheDocument();
});

test('ignores unknown nodes without throwing', () => {
  render(
    <PortableTextContent
      value={[
        {
          _type: 'block',
          _key: 'b1',
          style: 'normal',
          children: [span('s1', 'Kept text')],
          markDefs: [],
        },
        { _type: 'mysteryWidget', _key: 'w1', payload: { a: 1 } },
      ]}
    />
  );
  expect(screen.getByText('Kept text')).toBeInTheDocument();
});

test('extracts plain text from blocks and code, skipping images', () => {
  const text = portableTextToPlainText([
    {
      _type: 'block',
      _key: 'b1',
      style: 'h2',
      children: [span('s1', 'Title '), span('s2', 'part')],
      markDefs: [],
    },
    { _type: 'image', _key: 'i1', url: 'https://example.com/a.png', alt: 'x' },
    { _type: 'codeBlock', _key: 'c1', code: 'const a = 1;' },
    { _type: 'mysteryWidget', _key: 'w1' },
  ]);
  expect(text).toBe('Title part\nconst a = 1;');
});
