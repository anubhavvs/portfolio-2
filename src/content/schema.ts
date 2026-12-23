import { z } from 'zod';
import type {
  ArbitraryTypedObject,
  PortableTextBlock,
} from '@portabletext/types';

/**
 * Raw-boundary contract for the Sanity Content Lake query result.
 *
 * The schemas below accept the shapes Sanity actually returns
 * (`_id`, `_type`, `_key`, slug objects, contentImage objects with either an
 * uploaded asset reference or a plain URL) and normalize them into the
 * `SiteContent` shape consumed by the site.
 */

export const navigationPaths = [
  '/',
  '/experience',
  '/projects',
  '/blog',
  '/contact',
] as const;

export type NavigationPath = (typeof navigationPaths)[number];

export type ContentImage = {
  src: string;
  alt: string;
};

export type SiteSettings = {
  siteName: string;
  metaDescription: string;
  navigation: Array<{ label: string; path: NavigationPath }>;
  socials: Array<{
    platform: 'github' | 'linkedin';
    label: string;
    url: string;
  }>;
};

export type Profile = {
  image: ContentImage;
  skills: string[];
  specialization: string;
  title: string;
  bio: string;
};

export type Contact = {
  image: ContentImage;
  body: string;
  email: string;
};

export type Project = {
  id: string;
  order: number;
  name: string;
  image: ContentImage;
  description: string;
  link: string;
  type?: string;
};

export type Experience = {
  id: string;
  order: number;
  role: string;
  company: string;
  start?: string;
  end: string;
  location?: string;
  url?: string;
  tags?: string[];
};

export type PostBodyImageBlock = ArbitraryTypedObject & {
  url: string;
  alt?: string;
};

export type PostBodyCodeBlock = ArbitraryTypedObject & {
  code?: string;
  language?: string;
};

export type PostBodyBlock =
  | PortableTextBlock
  | PostBodyImageBlock
  | PostBodyCodeBlock
  | ArbitraryTypedObject;

export type Post = {
  id: string;
  title: string;
  slug: string;
  date: string;
  thumbnail?: ContentImage;
  credit?: string;
  tags: string[];
  body: PostBodyBlock[];
};

export type SiteContent = {
  siteSettings: SiteSettings;
  profile: Profile;
  contact: Contact;
  projects: Project[];
  experience: Experience[];
  posts: Post[];
};

const requiredString = z.string().min(1);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

const rawContentImage = z.looseObject({
  image: z
    .looseObject({
      asset: z.looseObject({ _ref: z.string() }),
    })
    .optional(),
  url: z.string().optional(),
  alt: z.string().optional(),
});

export type RawContentImage = z.infer<typeof rawContentImage>;

/**
 * Normalizes a contentImage object into `{ src, alt }`.
 *
 * A non-empty `url` wins (fixture/legacy images); otherwise the uploaded
 * asset `_ref` is resolved through `options.resolveAssetUrl`
 * (@sanity/image-url). The value fails validation with a readable error when
 * neither source is present.
 */
function contentImageSchema(options: CreateSiteContentSchemaOptions) {
  return rawContentImage.transform((raw, ctx) => {
    const url = raw.url?.trim();
    if (url) {
      return { src: url, alt: raw.alt ?? '' };
    }
    const ref = raw.image?.asset?._ref?.trim();
    if (ref && options.resolveAssetUrl) {
      return { src: options.resolveAssetUrl(ref), alt: raw.alt ?? '' };
    }
    ctx.addIssue({
      code: 'custom',
      message: ref
        ? 'Uploaded image asset cannot be resolved without a project context.'
        : 'Provide either an uploaded image or a URL/path.',
    });
    return z.NEVER;
  });
}

function isPortableTextBlock(
  value: unknown
): value is PortableTextBlock | ArbitraryTypedObject {
  if (!isRecord(value) || typeof value['_type'] !== 'string') {
    return false;
  }
  if (value['_type'] === 'block') {
    const children = value['children'];
    return (
      Array.isArray(children) &&
      children.length > 0 &&
      children.every(
        child => isRecord(child) && typeof child['text'] === 'string'
      )
    );
  }
  return true;
}

function imageAssetRef(value: unknown): string {
  if (!isRecord(value)) return '';
  const asset = value['asset'];
  if (!isRecord(asset)) return '';
  const ref = asset['_ref'];
  return typeof ref === 'string' ? ref.trim() : '';
}

function byOrderAsc(a: { order: number }, b: { order: number }): number {
  return a.order - b.order;
}

export type CreateSiteContentSchemaOptions = {
  /**
   * Resolves an uploaded Sanity asset reference (e.g. `image-abc-2000x1500-jpg`)
   * into a CDN URL. Required only when documents may contain uploaded assets.
   */
  resolveAssetUrl?: (ref: string) => string;
};

export type RawSiteContent = {
  siteSettings: unknown;
  profile: unknown;
  contactPage: unknown;
  projects: unknown[];
  experience: unknown[];
  posts: unknown[];
};

/**
 * Builds a schema that validates a raw Sanity query result and returns the
 * normalized `SiteContent`. Projects and experience are sorted by `order`
 * ascending, posts by `date` descending.
 */
export function createSiteContentSchema(
  options: CreateSiteContentSchemaOptions = {}
): z.ZodType<SiteContent> {
  const image = contentImageSchema(options);

  const siteSettings = z
    .looseObject({
      siteName: requiredString,
      metaDescription: requiredString,
      navigation: z
        .array(
          z.looseObject({
            label: requiredString,
            path: z.enum(navigationPaths),
          })
        )
        .min(1),
      socials: z.array(
        z.looseObject({
          platform: z.enum(['github', 'linkedin']),
          label: requiredString,
          url: z.url(),
        })
      ),
    })
    .transform(raw => ({
      siteName: raw.siteName,
      metaDescription: raw.metaDescription,
      navigation: raw.navigation.map(item => ({
        label: item.label,
        path: item.path,
      })),
      socials: raw.socials.map(item => ({
        platform: item.platform,
        label: item.label,
        url: item.url,
      })),
    }));

  const profile = z
    .looseObject({
      image,
      skills: z.array(requiredString),
      specialization: requiredString,
      title: requiredString,
      bio: requiredString,
    })
    .transform(raw => ({
      image: raw.image,
      skills: raw.skills,
      specialization: raw.specialization,
      title: raw.title,
      bio: raw.bio,
    }));

  const contact = z
    .looseObject({
      image,
      body: requiredString,
      email: z.email(),
    })
    .transform(raw => ({
      image: raw.image,
      body: raw.body,
      email: raw.email,
    }));

  const projects = z
    .array(
      z.looseObject({
        _id: requiredString,
        order: z.number().int(),
        name: requiredString,
        image,
        description: requiredString,
        link: z.url(),
        type: z.string().optional(),
      })
    )
    .transform(items =>
      [...items].sort(byOrderAsc).map(item => ({
        id: item._id,
        order: item.order,
        name: item.name,
        image: item.image,
        description: item.description,
        link: item.link,
        ...(item.type === undefined ? {} : { type: item.type }),
      }))
    );

  const experience = z
    .array(
      z.looseObject({
        _id: requiredString,
        order: z.number().int(),
        role: requiredString,
        company: requiredString,
        start: z.string().optional(),
        end: requiredString,
        location: z.string().optional(),
        url: z.url().optional(),
        tags: z.array(requiredString).optional(),
      })
    )
    .transform(items =>
      [...items].sort(byOrderAsc).map(item => ({
        id: item._id,
        order: item.order,
        role: item.role,
        company: item.company,
        ...(item.start === undefined ? {} : { start: item.start }),
        end: item.end,
        ...(item.location === undefined ? {} : { location: item.location }),
        ...(item.url === undefined ? {} : { url: item.url }),
        ...(item.tags === undefined ? {} : { tags: item.tags }),
      }))
    );

  const bodyBlocks = z
    .array(
      z.custom<PortableTextBlock | ArbitraryTypedObject>(isPortableTextBlock)
    )
    .min(1)
    .transform((blocks, ctx) =>
      blocks.map(block => {
        if (!isRecord(block) || block['_type'] !== 'image') return block;
        const ref = imageAssetRef(block);
        if (!ref) return block;
        if (!options.resolveAssetUrl) {
          ctx.addIssue({
            code: 'custom',
            message:
              'Uploaded body image asset cannot be resolved without a project context.',
          });
          return z.NEVER;
        }
        return { ...block, url: options.resolveAssetUrl(ref) };
      })
    );

  const posts = z
    .array(
      z.looseObject({
        _id: requiredString,
        title: requiredString,
        slug: z.looseObject({ current: requiredString }),
        date: z.iso.datetime(),
        thumbnail: image.optional(),
        credit: z.string().optional(),
        tags: z.array(requiredString),
        body: bodyBlocks,
      })
    )
    .transform(items =>
      [...items]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .map(item => ({
          id: item._id,
          title: item.title,
          slug: item.slug.current,
          date: item.date,
          ...(item.thumbnail === undefined
            ? {}
            : { thumbnail: item.thumbnail }),
          ...(item.credit === undefined ? {} : { credit: item.credit }),
          tags: item.tags,
          body: item.body,
        }))
    );

  return z
    .looseObject({
      siteSettings,
      profile,
      contactPage: contact,
      projects,
      experience,
      posts,
    })
    .transform(raw => ({
      siteSettings: raw.siteSettings,
      profile: raw.profile,
      contact: raw.contactPage,
      projects: raw.projects,
      experience: raw.experience,
      posts: raw.posts,
    }));
}
