import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end checks run against the built sites, not the dev server:
 *   npm run build && npm run build:fixtures && npm run test:e2e
 *
 * They use the Google Chrome and Microsoft Edge already installed on the
 * computer (Playwright's `channel` option), so no browser download is needed.
 */
const SITE = 'http://127.0.0.1:4383';
const FIXTURES = 'http://127.0.0.1:4384';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list']],
  use: { trace: 'retain-on-failure' },
  projects: [
    {
      name: 'chrome',
      testMatch: /(site|journey|review|discovery)\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], channel: 'chrome', baseURL: SITE },
    },
    {
      name: 'fixtures',
      testMatch: /fixtures\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], channel: 'chrome', baseURL: FIXTURES },
    },
    {
      name: 'edge',
      testMatch: /journey\.spec\.ts/,
      use: { ...devices['Desktop Edge'], channel: 'msedge', baseURL: SITE },
    },
    {
      // Device emulation in desktop Chrome, not a real phone.
      name: 'phone-emulation',
      testMatch: /journey\.spec\.ts/,
      use: { ...devices['Pixel 7'], channel: 'chrome', baseURL: SITE },
    },
    {
      // Layout-shift and interaction timing: runs last, on its own (see timing.spec.ts).
      // It is skipped when an earlier project fails; fix that first.
      name: 'timing',
      testMatch: /timing\.spec\.ts/,
      dependencies: ['chrome', 'fixtures', 'edge', 'phone-emulation'],
      use: { ...devices['Desktop Chrome'], channel: 'chrome', baseURL: SITE },
    },
  ],
  webServer: [
    {
      command: 'node scripts/serve.mjs out --port 4383',
      url: `${SITE}/`,
      reuseExistingServer: false,
    },
    {
      command: 'node scripts/serve.mjs .fixture-build --port 4384',
      url: `${FIXTURES}/`,
      reuseExistingServer: false,
    },
  ],
});
