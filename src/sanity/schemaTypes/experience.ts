import { defineField, defineType } from 'sanity';

export const experience = defineType({
  name: 'experience',
  title: 'Experience',
  type: 'document',
  fields: [
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      validation: rule => rule.required().integer(),
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'company',
      title: 'Company',
      type: 'string',
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'end',
      title: 'End',
      type: 'string',
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'start',
      title: 'Start',
      type: 'string',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
    }),
  ],
});
