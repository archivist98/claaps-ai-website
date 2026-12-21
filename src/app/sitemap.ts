import type { MetadataRoute } from 'next';
import { capabilities } from '@/content/capabilities';
import { publicSolutions } from '@/content/registry';
import { site } from '@/content/site';

export const dynamic = 'force-static';

/** Lists public pages only once a verified domain is configured. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.url) return [];
  const paths = [
    '/',
    '/ai-solutions/',
    ...publicSolutions.map((solution) => `/ai-solutions/${solution.slug}/`),
    '/capabilities/',
    ...capabilities.map((capability) => `/capabilities/${capability.id}/`),
    '/industries/',
    '/case-studies/',
    '/approach/',
    '/about/',
    '/contact/',
  ];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
