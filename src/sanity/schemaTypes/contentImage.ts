import { defineField, defineType } from 'sanity';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasNonEmptyImageRef(image: unknown): boolean {
  if (!isRecord(image)) return false;
  const asset = image['asset'];
  if (!isRecord(asset)) return false;
  const ref = asset['_ref'];
  return typeof ref === 'string' && ref.trim() !== '';
}

function hasNonEmptyUrl(url: unknown): boolean {
  return typeof url === 'string' && url.trim() !== '';
}

export const contentImage = defineType({
  name: 'contentImage',
  title: 'Content Image',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'url',
      title: 'URL / Path',
      type: 'string',
    }),
    defineField({
      name: 'alt',
      title: 'Alt text',
      type: 'string',
    }),
  ],
  validation: rule =>
    rule.custom(value => {
      if (!isRecord(value)) {
        return 'Provide either an uploaded image or a URL/path.';
      }
      if (hasNonEmptyImageRef(value['image']) || hasNonEmptyUrl(value['url'])) {
        return true;
      }
      return 'Provide either an uploaded image or a URL/path.';
    }),
});
