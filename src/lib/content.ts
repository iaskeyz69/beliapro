import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

export const reader = createReader(process.cwd(), keystaticConfig);

export async function getSettings() {
  const settings = await reader.singletons.settings.read();
  if (!settings) {
    throw new Error('Site settings are missing. Add them in /keystatic under Site settings.');
  }
  return settings;
}

export async function getPage(slug: string) {
  const page = await reader.collections.pages.read(slug);
  if (!page) {
    throw new Error(`Page "${slug}" is missing from Keystatic content.`);
  }
  return page;
}

export async function listPublicPages() {
  const slugs = await reader.collections.pages.list();
  const pages = await Promise.all(
    slugs.map(async (slug) => {
      const page = await reader.collections.pages.read(slug);
      return {
        slug,
        published: page?.published !== false,
      };
    }),
  );

  return pages.filter((page) => page.published && page.slug !== 'home' && !RESERVED_SLUGS.has(page.slug));
}

const RESERVED_SLUGS = new Set(['keystatic', 'api']);

export function frameClass(frame: string) {
  if (frame === 'padded') return 'pt-32 pb-section-gap';
  if (frame === 'news') return 'pt-32 pb-section-gap px-margin-mobile md:px-8 max-w-7xl mx-auto';
  return '';
}

export type Settings = NonNullable<Awaited<ReturnType<typeof reader.singletons.settings.read>>>;
export type PageData = NonNullable<Awaited<ReturnType<typeof reader.collections.pages.read>>>;
export type Section = PageData['sections'][number];

export function pageImage(page: Pick<PageData, 'ogImage' | 'ogImageUpload'>, fallback = '/images/home.png') {
  return page.ogImageUpload || page.ogImage || fallback;
}
