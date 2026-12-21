import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Page } from '@playwright/test';

export interface Watch {
  errors: string[];
  failed: string[];
  writes: string[];
  urls: string[];
}

/**
 * Records console errors, failed or broken requests, every requested URL and
 * any request other than GET or HEAD (the site should never send anything).
 */
export function watch(page: Page, options: { expectNotFound?: boolean } = {}): Watch {
  const seen: Watch = { errors: [], failed: [], writes: [], urls: [] };
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    // The browser logs the deliberate 404 status of a missing page.
    if (options.expectNotFound && /status of 404/.test(message.text())) return;
    seen.errors.push(message.text());
  });
  page.on('pageerror', (error) => seen.errors.push(error.message));
  page.on('request', (request) => {
    seen.urls.push(request.url());
    if (!['GET', 'HEAD'].includes(request.method()))
      seen.writes.push(`${request.method()} ${request.url()}`);
  });
  page.on('response', (response) => {
    if (response.status() < 400) return;
    if (options.expectNotFound && response.request().isNavigationRequest()) return;
    seen.failed.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', (request) => {
    // Prefetches cancelled by a navigation are not broken resources.
    if (request.failure()?.errorText.includes('ERR_ABORTED')) return;
    seen.failed.push(`${request.failure()?.errorText} ${request.url()}`);
  });
  return seen;
}

/** Scrolls through the page so below-the-fold content is revealed. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (
      let y = 0;
      y < document.documentElement.scrollHeight;
      y += Math.round(window.innerHeight * 0.7)
    ) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((resolve) => setTimeout(resolve, 1000));
  });
}

/** Waits until no CSS animation or transition is running (fades would skew contrast checks). */
export async function settle(page: Page) {
  await page.waitForFunction(
    () => document.getAnimations().every((animation) => animation.playState !== 'running'),
    undefined,
    { timeout: 5000 },
  );
}

/** How far the page scrolls sideways (0 when nothing overflows). */
export function overflowX(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

/** Every page route in a built site, such as `/` or `/ai-solutions/`. */
export function builtRoutes(root: string): string[] {
  return walk(root)
    .filter((file) => file.endsWith(`${sep}index.html`) || file === join(root, 'index.html'))
    .map((file) => `/${relative(root, file).split(sep).slice(0, -1).join('/')}/`.replace('//', '/'))
    .filter((route) => !route.startsWith('/_') && !route.startsWith('/404'))
    .sort();
}

const TEXT_FILE = /\.(html|txt|json|xml|js|css|webmanifest)$/;

/** Text files in a built site, for checking what was published. */
export function builtTextFiles(root: string): { file: string; text: string }[] {
  return walk(root)
    .filter((file) => TEXT_FILE.test(file))
    .map((file) => ({ file: relative(root, file), text: readFileSync(file, 'utf8') }));
}

/** Internal links and sources in built HTML that point at nothing. */
export function brokenLinks(root: string): string[] {
  const broken = new Set<string>();
  for (const { file, text } of builtTextFiles(root).filter(({ file }) => file.endsWith('.html'))) {
    for (const match of text.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const target = decodeURIComponent(match[1]!.split(/[?#]/)[0]!);
      const path = target.endsWith('/') ? join(root, target, 'index.html') : join(root, target);
      if (!existsSync(path)) broken.add(`${file} -> ${match[1]}`);
    }
  }
  return [...broken].sort();
}
