import type { StructureResolver } from 'sanity/structure';

type StructureBuilder = Parameters<StructureResolver>[0];

const singleton = (
  S: StructureBuilder,
  id: string,
  schemaType: string,
  title: string
) =>
  S.listItem()
    .id(id)
    .title(title)
    .child(S.document().schemaType(schemaType).documentId(id));

export const structure: StructureResolver = S =>
  S.list()
    .title('Content')
    .items([
      singleton(S, 'siteSettings', 'siteSettings', 'Site Settings'),
      singleton(S, 'profile', 'profile', 'Profile'),
      singleton(S, 'contactPage', 'contactPage', 'Contact Page'),
      S.divider(),
      S.listItem()
        .id('project')
        .title('Projects')
        .child(
          S.documentTypeList('project')
            .title('Projects')
            .defaultOrdering([{ field: 'order', direction: 'asc' }])
        ),
      S.listItem()
        .id('experience')
        .title('Experience')
        .child(
          S.documentTypeList('experience')
            .title('Experience')
            .defaultOrdering([{ field: 'order', direction: 'asc' }])
        ),
      S.listItem()
        .id('post')
        .title('Posts')
        .child(
          S.documentTypeList('post')
            .title('Posts')
            .defaultOrdering([{ field: 'date', direction: 'desc' }])
        ),
    ]);
