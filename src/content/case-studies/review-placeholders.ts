import type { ReviewPlaceholder } from '@/types/case-study';

/**
 * Fictional examples for a clean checkout. Local working names belong only in
 * the ignored review-placeholders.local.ts file.
 *
 * This module is reached only through the `@review-placeholders` alias when a
 * build sets CLAAPS_REVIEW_PLACEHOLDERS=show (npm run build:review). The normal
 * build resolves the alias to no-review-placeholders.ts, so these names are not
 * part of it at all.
 */
export const reviewPlaceholders: ReviewPlaceholder[] = [
  {
    id: 'sample-one',
    name: 'Sample project one',
    status: 'Proposed case study. Client approval pending.',
  },
  {
    id: 'sample-two',
    name: 'Sample project two',
    status: 'Proposed case study. Client approval pending.',
  },
];
