/**
 * Captures review screenshots of a served build with the installed Google Chrome.
 *
 *   node scripts/capture-screens.mjs <baseUrl> <outDir> <prefix> [route-set]
 *
 * route-set: "v1" (routes that existed in v1.1) or "v2" (adds Industries and
 * Our work). For every route and width it saves the first screen (`_fold`) and
 * the whole page (`_full`). Full pages use a window as tall as the page rather
 * than Playwright's fullPage option, which briefly shrinks the window. Reduced
 * motion is on, so every block is captured in its final state.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const [baseUrl, outDir, prefix = 'shot', routeSet = 'v2'] = process.argv.slice(2);
if (!baseUrl || !outDir) {
  console.error('Usage: node scripts/capture-screens.mjs <baseUrl> <outDir> <prefix> [v1|v2]');
  process.exit(1);
}

const common = [
  ['01-home', '/'],
  ['02-solutions', '/ai-solutions/'],
  ['03-solution-policy', '/ai-solutions/policy-answer-assistant/'],
  ['04-solution-call-routing', '/ai-solutions/inbound-call-routing/'],
  ['05-solution-approval', '/ai-solutions/approval-workflow-assistant/'],
  ['06-capabilities', '/capabilities/'],
  ['07-capability-voice', '/capabilities/voice-ai/'],
  ['08-approach', '/approach/'],
  ['09-about', '/about/'],
  ['10-contact-from-solution', '/contact/?intent=demo&solution=policy-answer-assistant'],
  ['11-not-found', '/no-such-page/'],
];
const v2Only = [
  ['12-industries', '/industries/'],
  ['13-our-work', '/case-studies/'],
];
const routes = routeSet === 'v1' ? common : [...common, ...v2Only];
const widths = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const view of widths) {
    const context = await browser.newContext({
      viewport: { width: view.width, height: view.height },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
      hasTouch: view.name === 'mobile',
      isMobile: view.name === 'mobile',
    });
    const page = await context.newPage();
    for (const [name, route] of routes) {
      const url = new URL(route, baseUrl).toString();
      await page.setViewportSize({ width: view.width, height: view.height });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const base = path.join(outDir, `${prefix}_${name}_${view.name}`);
      await page.screenshot({ path: `${base}_fold.png` });
      // Scroll through so lazy images load, then size the window to the page.
      const height = await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 60));
        }
        window.scrollTo(0, 0);
        return document.documentElement.scrollHeight;
      });
      await page.setViewportSize({ width: view.width, height: Math.min(height, 20000) });
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${base}_full.png` });
      console.log(`saved ${path.basename(base)} (${view.width} × ${height})`);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
