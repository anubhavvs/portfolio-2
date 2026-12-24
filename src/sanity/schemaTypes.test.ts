import { describe, expect, it } from 'vitest';
import { schemaTypes } from './schemaTypes';

interface SchemaType {
  name?: string;
  type?: string;
  fields?: Array<{ name: string }>;
}

const byName = (name: string): SchemaType | undefined =>
  schemaTypes.find(t => t.name === name);

const fieldNames = (name: string): string[] =>
  (byName(name)?.fields ?? []).map(f => f.name);

describe('schemaTypes contract', () => {
  it('registers the six document types with required field names', () => {
    const documents: Array<[string, string[]]> = [
      ['siteSettings', ['siteName', 'metaDescription', 'navigation']],
      ['profile', ['image', 'skills', 'specialization', 'title', 'bio']],
      ['contactPage', ['image', 'body']],
      ['project', ['order', 'name', 'image', 'description', 'link']],
      ['experience', ['order', 'role', 'company', 'end']],
      ['post', ['title', 'slug', 'date', 'body']],
    ];

    for (const [docName, requiredFields] of documents) {
      expect(byName(docName), `${docName} type is registered`).toBeDefined();
      for (const field of requiredFields) {
        expect(
          fieldNames(docName),
          `${docName}.${field} field is present`
        ).toContain(field);
      }
    }
  });

  it('does not expose an email field on the contact page schema', () => {
    expect(fieldNames('contactPage')).not.toContain('email');
  });

  it('registers siteSettings, profile, and contactPage as document types', () => {
    for (const singleton of ['siteSettings', 'profile', 'contactPage']) {
      expect(byName(singleton)?.type).toBe('document');
    }
  });

  it('registers the reusable contentImage object type', () => {
    const image = byName('contentImage');
    expect(image).toBeDefined();
    expect(image?.type).toBe('object');
    expect(image?.fields?.map(f => f.name)).toEqual(
      expect.arrayContaining(['image', 'url', 'alt'])
    );
  });
});
