import { existsSync } from 'node:fs';
import type { NextConfig } from 'next';

/**
 * The site is exported as static files (`out/`), so it can be reviewed locally
 * and hosted on any static host later.
 *
 * `CLAAPS_CONTENT=fixtures` (npm run build:fixtures) swaps the solution
 * catalogue for the isolated test fixtures used by the end-to-end checks and
 * exports that copy to `.fixture-build/` instead of `out/`. The normal build
 * never resolves the fixture module, so fixture records cannot reach it.
 */
const useFixtures = process.env.CLAAPS_CONTENT === 'fixtures';

/**
 * `CLAAPS_REVIEW_PLACEHOLDERS=show` (npm run build:review) adds clearly
 * labelled, review-only placeholders for proposed case studies and exports to
 * `.review-build/`. Without it the placeholder module is never resolved, so
 * unapproved names cannot reach `out/`.
 */
const showPlaceholders = process.env.CLAAPS_REVIEW_PLACEHOLDERS === 'show';
const localExamples = './src/content/case-studies/review-placeholders.local.ts';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  distDir: useFixtures ? '.fixture-build' : showPlaceholders ? '.review-build' : '.next',
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  devIndicators: false,
  turbopack: {
    resolveAlias: {
      '@content-source': useFixtures ? './tests/fixtures/source.ts' : './src/content/source.ts',
      '@review-placeholders': showPlaceholders
        ? existsSync(localExamples)
          ? localExamples
          : './src/content/case-studies/review-placeholders.ts'
        : './src/content/case-studies/no-review-placeholders.ts',
    },
  },
};

export default nextConfig;
