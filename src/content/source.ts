/**
 * Everything the site publishes from records. `@content-source` points here,
 * or at tests/fixtures/source.ts when built with CLAAPS_CONTENT=fixtures, so
 * fixture records can never reach the normal build.
 */
export { solutionRecords } from './solutions';
export { caseStudyRecords, industryRecords } from './evidence/records';
