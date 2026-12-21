import { defineConfig } from '@playwright/test';

/**
 * Renders the product-screen visuals (frames.spec.ts) with the installed
 * Chrome. Run through `npm run visuals`; it is not part of the test suite.
 */
export default defineConfig({
  testDir: '.',
  testMatch: /frames\.spec\.ts/,
  reporter: [['list']],
  workers: 1,
  use: {
    channel: 'chrome',
    viewport: { width: 800, height: 500 },
    deviceScaleFactor: 2,
  },
});
