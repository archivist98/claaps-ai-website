import { chromium } from '@playwright/test';
import { readdirSync, statSync } from 'node:fs';
import os from 'node:os';
const browser = await chromium.launch({ channel: 'chrome' });
console.log(os.version(), os.arch(), os.cpus()[0].model, process.version, browser.version());
const files = readdirSync('out', { recursive: true })
  .map((f) => 'out/' + f)
  .filter((f) => statSync(f).isFile());
for (const ext of ['webp', 'js', 'css', 'html'])
  console.log(
    ext,
    files.filter((f) => f.endsWith('.' + ext)).reduce((n, f) => n + statSync(f).size, 0),
    'bytes on disk',
  );
try {
  for (const width of [1440, 390]) {
    for (let i = 0; i < 3; i++) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        deviceScaleFactor: 1,
      });
      await page.addInitScript(() => {
        window.shift = 0;
        window.lcp = 0;
        new PerformanceObserver((l) =>
          l.getEntries().forEach((e) => {
            if (!e.hadRecentInput) window.shift += e.value;
          }),
        ).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((l) => (window.lcp = l.getEntries().at(-1).startTime)).observe({
          type: 'largest-contentful-paint',
          buffered: true,
        });
      });
      await page.goto('http://127.0.0.1:4382/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(700);
      console.log(
        width,
        await page.evaluate(() => ({
          cls: window.shift,
          lcpMs: window.lcp,
          loadMs: performance.getEntriesByType('navigation')[0].loadEventEnd,
          resources: performance.getEntriesByType('resource').length,
          transferBytes: performance.getEntries().reduce((n, e) => n + (e.transferSize || 0), 0),
        })),
      );
      await page.close();
    }
  }
} finally {
  await browser.close();
}
