/** Site-wide facts. Only verified details belong here. */

export const site = {
  name: 'CLAAPS AI',
  company: 'CLAAPS Technology & Services',
  /** Suggested by the company guide; subject to management approval. */
  tagline: 'Practical AI. Less manual work.',
  description:
    'CLAAPS builds practical AI systems for work teams already do: finding policy answers, routing calls and reviewing documents, with the source behind every answer.',
  /**
   * Public origin, for canonical, social and sitemap URLs. Leave unset until a
   * domain is verified; while unset, every page asks search engines not to index it.
   */
  url: normaliseUrl(process.env.CLAAPS_SITE_URL),
  year: 2026,
} as const;

function normaliseUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.origin;
  } catch {
    return null;
  }
}

export interface NavItem {
  label: string;
  href: string;
}

/** Main navigation, in the order of the company guide. Insights is deferred. */
export const primaryNav: NavItem[] = [
  { label: 'AI Solutions', href: '/ai-solutions/' },
  { label: 'Capabilities', href: '/capabilities/' },
  { label: 'Industries', href: '/industries/' },
  { label: 'Our work', href: '/case-studies/' },
  { label: 'Approach', href: '/approach/' },
  { label: 'About', href: '/about/' },
];

/**
 * Destinations that need approval before they can be linked. The footer states
 * their status instead of linking to pages or profiles that do not exist.
 */
export const pendingDestinations = [
  'Privacy notice and terms',
  'Company address and registration details',
  'Social profiles',
] as const;

export const demoHref = '/contact/?intent=demo';
export const contactHref = '/contact/?intent=question';
