import type { Metadata } from 'next';
import { site } from '@/content/site';

interface PageMeta {
  title: string;
  description: string;
  /** Path with trailing slash, for example `/ai-solutions/`. */
  path: string;
}

/**
 * Per-page metadata. Canonical and social URLs are only emitted once a
 * verified domain is configured (CLAAPS_SITE_URL); until then the root layout
 * keeps every page out of search indexes.
 */
export function pageMetadata({ title, description, path }: PageMeta): Metadata {
  return {
    title,
    description,
    alternates: site.url ? { canonical: path } : undefined,
    openGraph: {
      title,
      description,
      siteName: site.name,
      type: 'website',
      locale: 'en_GB',
      ...(site.url ? { url: path } : {}),
    },
    twitter: { card: 'summary', title, description },
  };
}
