import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // Unit tests run against the isolated fixtures, never the live catalogue.
      '@content-source': path('./tests/fixtures/source.ts'),
      '@review-placeholders': path('./src/content/case-studies/no-review-placeholders.ts'),
      '@': path('./src'),
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
