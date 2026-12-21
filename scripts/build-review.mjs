#!/usr/bin/env node
/**
 * Builds the internal review copy with clearly labelled placeholders for
 * proposed (unapproved) case studies, into .review-build/. Never publish this
 * copy: the normal build (`npm run build` → out/) contains no placeholders.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const next = require.resolve('next/dist/bin/next');

const result = spawnSync(process.execPath, [next, 'build'], {
  stdio: 'inherit',
  env: { ...process.env, CLAAPS_REVIEW_PLACEHOLDERS: 'show' },
});
if (result.status !== 0) process.exit(result.status ?? 1);

const flatten = spawnSync(
  process.execPath,
  ['scripts/flatten-segment-files.mjs', '.review-build'],
  { stdio: 'inherit' },
);
process.exit(flatten.status ?? 1);
