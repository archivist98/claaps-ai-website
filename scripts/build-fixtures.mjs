#!/usr/bin/env node
/**
 * Builds the site from the isolated test fixtures (tests/fixtures/solutions.ts)
 * into .fixture-build/, for the end-to-end catalogue checks. Works the same on
 * Windows, macOS and Linux.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const next = require.resolve('next/dist/bin/next');

const result = spawnSync(process.execPath, [next, 'build'], {
  stdio: 'inherit',
  env: { ...process.env, CLAAPS_CONTENT: 'fixtures' },
});
if (result.status !== 0) process.exit(result.status ?? 1);

// Same correction as `npm run build` (see flatten-segment-files.mjs).
const flatten = spawnSync(
  process.execPath,
  ['scripts/flatten-segment-files.mjs', '.fixture-build'],
  { stdio: 'inherit' },
);
process.exit(flatten.status ?? 1);
