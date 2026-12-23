import { defineArrayMember, defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'siteName',
      title: 'Site Name',
      type: 'string',
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description',
      type: 'text',
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'navigation',
      title: 'Navigation',
      type: 'array',
      validation: rule => rule.required(),
      of: [
        defineArrayMember({
          name: 'navItem',
          title: 'Nav Item',
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              validation: rule => rule.required(),
            }),
            defineField({
              name: 'path',
              title: 'Path',
              type: 'string',
              options: {
                list: ['/', '/experience', '/projects', '/blog', '/contact'],
              },
              validation: rule => rule.required(),
            }),
          ],
          preview: {
            select: { title: 'label', subtitle: 'path' },
          },
        }),
      ],
    }),
    defineField({
      name: 'socials',
      title: 'Socials',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'social',
          title: 'Social',
          type: 'object',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: { list: ['github', 'linkedin'] },
              validation: rule => rule.required(),
            }),
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              validation: rule => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
              validation: rule =>
                rule.required().uri({ scheme: ['http', 'https'] }),
            }),
          ],
        }),
      ],
    }),
  ],
});
