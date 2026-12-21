import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { capabilities } from '../../src/content/capabilities';
import { publicSolutions } from '../../src/content/registry';
import { visuals } from '../../src/content/visuals';
import {
  brokenLinks,
  builtRoutes,
  builtTextFiles,
  overflowX,
  scrollThrough,
  settle,
  watch,
} from './support';

/** Checks against the built site in out/ with the real catalogue. */
const routes = builtRoutes('out');

test.describe('every page', () => {
  test('the build has exactly one page per route, solution and capability', () => {
    expect(routes).toEqual(
      [
        '/',
        '/about/',
        '/ai-solutions/',
        ...publicSolutions.map((solution) => `/ai-solutions/${solution.slug}/`),
        '/approach/',
        '/capabilities/',
        ...capabilities.map((capability) => `/capabilities/${capability.id}/`),
        '/case-studies/',
        '/contact/',
        '/industries/',
      ].sort(),
    );
  });

  test('internal links and sources all resolve', () => {
    expect(brokenLinks('out')).toEqual([]);
  });

  test('every page has its own title and description, and the review build stays unindexed', () => {
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    for (const route of routes) {
      const html = readFileSync(`out${route}index.html`, 'utf8');
      const title = /<title>([^<]+)<\/title>/.exec(html)?.[1] ?? '';
      const description = /<meta name="description" content="([^"]+)"/.exec(html)?.[1] ?? '';
      expect(title, route).not.toBe('');
      expect(description.length, route).toBeGreaterThan(40);
      expect(html, route).toContain('<meta name="robots" content="noindex, nofollow"/>');
      expect(titles.get(title), `${route} repeats a title`).toBeUndefined();
      expect(descriptions.get(description), `${route} repeats a description`).toBeUndefined();
      titles.set(title, route);
      descriptions.set(description, route);
    }
    expect(readFileSync('out/robots.txt', 'utf8')).toMatch(/Disallow: \/\s*$/m);
    // No domain is approved yet, so the sitemap lists nothing rather than invent one.
    expect(readFileSync('out/sitemap.xml', 'utf8')).not.toContain('<loc>');
  });

  test('the logo file is the original supplied asset, unchanged', () => {
    const hash = createHash('sha256')
      .update(readFileSync('out/brand/claaps-logo.png'))
      .digest('hex');
    expect(hash).toBe('a3a4faead5e8fa1a017604021a7e77b59d717758733305c24c9947179604e03b');
  });

  for (const route of routes) {
    test(`loads cleanly: ${route}`, async ({ page }) => {
      const seen = watch(page);
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await scrollThrough(page);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('img:not([alt])')).toHaveCount(0);
      await expect(
        page.locator('svg[role="img"]:not([aria-label]):not([aria-labelledby])'),
      ).toHaveCount(0);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      expect(await overflowX(page)).toBeLessThanOrEqual(0);
      expect(seen.errors).toEqual([]);
      expect(seen.failed).toEqual([]);
      // Everything comes from the site itself: no third-party scripts, fonts or trackers.
      const origin = new URL(page.url()).origin;
      expect(
        seen.urls.filter((url) => !url.startsWith(`${origin}/`) && !url.startsWith('data:')),
      ).toEqual([]);
    });
  }
});

test.describe('interactive examples', () => {
  test('the answer example explains each answer and clears the previous one', async ({ page }) => {
    await page.goto('/');
    const demo = page.getByRole('region', { name: 'Show where the answer came from' });
    const yes = demo.getByText('Yes. Unopened items qualify within 14 days of delivery.');
    const no = demo.getByText('This clause only covers unopened items.');

    await expect(yes).toBeVisible();
    await expect(demo.getByText('Source: Returns §2')).toBeVisible();

    await demo.getByText('What if I opened it?').click();
    await expect(yes).toHaveCount(0);
    await expect(no).toBeVisible();
    await demo.getByRole('button', { name: 'Hand over to a person' }).click();
    await expect(demo.getByText(/Passed to the returns team/)).toBeVisible();

    await demo.getByText('Can I return an unopened item ten days after delivery?').click();
    await expect(yes).toBeVisible();
    await expect(no).toHaveCount(0);
    await expect(demo.getByText(/Passed to the returns team/)).toHaveCount(0);
  });

  test('the routing example shows the checks and destination for each call', async ({ page }) => {
    await page.goto('/ai-solutions/inbound-call-routing/');
    const demo = page.getByRole('region', {
      name: 'Follow a call from first words to the right team',
    });

    await demo.getByText('Bereavement', { exact: true }).click();
    await expect(demo.getByText('A person takes over')).toBeVisible();
    await expect(demo.getByText('Specialist support team', { exact: true })).toBeVisible();
    await expect(demo.getByText('Billing team', { exact: true })).toHaveCount(0);

    await demo.getByText('Charged twice', { exact: true }).click();
    await expect(demo.getByText('Routed automatically')).toBeVisible();
    await expect(demo.getByText('Billing team', { exact: true })).toBeVisible();
    await expect(demo.getByText('Specialist support team', { exact: true })).toHaveCount(0);
  });

  test('the approval example routes each request by the rules', async ({ page }) => {
    await page.goto('/ai-solutions/approval-workflow-assistant/');
    const demo = page.getByRole('region', { name: 'Send three requests through the same rules' });

    await expect(demo.getByText('Line manager', { exact: true })).toBeVisible();
    await expect(demo.getByText('Routed automatically')).toBeVisible();

    await demo.getByText('Subscription above the limit', { exact: true }).click();
    await expect(demo.getByText('Line manager, then finance', { exact: true })).toBeVisible();
    await expect(demo.getByText('Above the line manager’s limit')).toBeVisible();

    await demo.getByText('Supplier not yet approved', { exact: true }).click();
    await expect(demo.getByText('A person takes over')).toBeVisible();
    await expect(demo.getByText('Procurement review', { exact: true })).toBeVisible();
    await expect(demo.getByText('Line manager, then finance', { exact: true })).toHaveCount(0);
  });

  test('cards scrolled into view settle in once and are never hidden', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('section[aria-labelledby="featured-title"] [data-rise]');
    // Cards below the first screen are fully visible before they are reached.
    expect(
      await cards.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).opacity)),
    ).toEqual(['1', '1', '1', '1']);

    await page.locator('#featured-title').scrollIntoViewIfNeeded();
    await expect(cards.first()).toHaveClass(/\brisen\b/);
    const lowest = await cards.first().evaluate(async (node) => {
      let min = 1;
      for (let frame = 0; frame < 20; frame += 1) {
        min = Math.min(min, Number(getComputedStyle(node).opacity));
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return min;
    });
    expect(lowest).toBeGreaterThanOrEqual(0.4);

    // Once settled, scrolling away and back does not replay it.
    await page.waitForTimeout(900);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('#featured-title').scrollIntoViewIfNeeded();
    const replaying = await cards
      .first()
      .evaluate(
        (node) =>
          node.getAnimations().filter((animation) => animation.playState === 'running').length,
      );
    expect(replaying).toBe(0);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('answers appear at once and nothing animates', async ({ page }) => {
      await page.goto('/');
      const demo = page.getByRole('region', { name: 'Show where the answer came from' });
      await demo.getByText('What if I opened it?').click();
      await expect(demo.getByText('This clause only covers unopened items.')).toBeVisible({
        timeout: 300,
      });

      await scrollThrough(page);
      const hidden = await page.$$eval(
        'main *',
        (nodes) => nodes.filter((node) => getComputedStyle(node).opacity === '0').length,
      );
      expect(hidden).toBe(0);
      const running = await page.evaluate(
        () =>
          document.getAnimations().filter((animation) => animation.playState === 'running').length,
      );
      expect(running).toBe(0);
      await expect(page.locator('.risen')).toHaveCount(0);

      await page.goto('/ai-solutions/inbound-call-routing/');
      const route = page.getByRole('region', {
        name: 'Follow a call from first words to the right team',
      });
      await route.getByText('Bereavement', { exact: true }).click();
      await expect(route.getByText('Specialist support team', { exact: true })).toBeVisible({
        timeout: 300,
      });

      await page.goto('/ai-solutions/approval-workflow-assistant/');
      const approval = page.getByRole('region', {
        name: 'Send three requests through the same rules',
      });
      await approval.getByText('Supplier not yet approved', { exact: true }).click();
      await expect(approval.getByText('Procurement review', { exact: true })).toBeVisible({
        timeout: 300,
      });
    });
  });
});

test.describe('examples under rapid and repeated changes', () => {
  test('the answer example always shows the answer for the question now selected', async ({
    page,
  }) => {
    await page.goto('/');
    const demo = page.getByRole('region', { name: 'Show where the answer came from' });
    const yes = demo.getByText('Yes. Unopened items qualify within 14 days of delivery.');
    const no = demo.getByText('This clause only covers unopened items.');
    const unopened = demo.getByText('Can I return an unopened item ten days after delivery?');
    const opened = demo.getByText('What if I opened it?');

    // No waiting between clicks: each change lands while the previous one is still checking.
    await opened.click();
    await unopened.click();
    await opened.click();
    await expect(no).toBeVisible();
    await expect(yes).toHaveCount(0);
    await expect(demo.getByText('Source: Returns §2')).toHaveCount(0);
    await expect(demo.getByRole('button', { name: 'Hand over to a person' })).toBeVisible();

    await demo.getByRole('button', { name: 'Hand over to a person' }).click();
    await unopened.click();
    await expect(yes).toBeVisible();
    await expect(demo.getByText('Source: Returns §2')).toBeVisible();
    await expect(no).toHaveCount(0);
    await expect(demo.getByText(/Passed to the returns team/)).toHaveCount(0);
    await expect(demo.getByRole('button', { name: 'Hand over to a person' })).toHaveCount(0);
  });

  test('the routing example never keeps a previous call’s checks or destination', async ({
    page,
  }) => {
    await page.goto('/ai-solutions/inbound-call-routing/');
    const demo = page.getByRole('region', {
      name: 'Follow a call from first words to the right team',
    });
    await demo.getByText('Bereavement', { exact: true }).click();
    await demo.getByText('Unclear reason', { exact: true }).click();
    await demo.getByText('Charged twice', { exact: true }).click();
    await expect(demo.getByText('Billing team', { exact: true })).toBeVisible();
    await expect(demo.getByText('Billing: duplicate charge')).toBeVisible();
    await expect(demo.getByText('Specialist support team', { exact: true })).toHaveCount(0);
    await expect(
      demo.getByText('General enquiries, answered by a person', { exact: true }),
    ).toHaveCount(0);
    await expect(demo.getByText('On your sensitive list')).toHaveCount(0);

    await demo.getByText('Unclear reason', { exact: true }).click();
    await expect(
      demo.getByText('General enquiries, answered by a person', { exact: true }),
    ).toBeVisible();
    await expect(demo.getByText('A person takes over')).toBeVisible();
    await expect(demo.getByText('Billing: duplicate charge')).toHaveCount(0);
  });

  test('the approval example matches the request now selected, in reverse order too', async ({
    page,
  }) => {
    await page.goto('/ai-solutions/approval-workflow-assistant/');
    const demo = page.getByRole('region', { name: 'Send three requests through the same rules' });
    await demo.getByText('Supplier not yet approved', { exact: true }).click();
    await demo.getByText('Subscription above the limit', { exact: true }).click();
    await demo.getByText('Laptop for a new starter', { exact: true }).click();
    await expect(demo.getByText('Line manager', { exact: true })).toBeVisible();
    await expect(demo.getByText('On the standard equipment list')).toBeVisible();
    await expect(demo.getByText('Procurement review', { exact: true })).toHaveCount(0);
    await expect(demo.getByText('Line manager, then finance', { exact: true })).toHaveCount(0);

    await demo.getByText('Supplier not yet approved', { exact: true }).click();
    await expect(demo.getByText('Procurement review', { exact: true })).toBeVisible();
    await expect(demo.getByText(/asked for the supplier’s details/)).toBeVisible();
    await expect(demo.getByText('On the standard equipment list')).toHaveCount(0);
  });

  test('the routing and approval examples can be driven from the keyboard', async ({ page }) => {
    await page.goto('/ai-solutions/inbound-call-routing/');
    const route = page.getByRole('region', {
      name: 'Follow a call from first words to the right team',
    });
    await route.getByRole('radio', { checked: true }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(route.getByRole('radio', { checked: true })).toHaveAttribute('value', 'unclear');
    await expect(
      route.getByText('General enquiries, answered by a person', { exact: true }),
    ).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(route.getByRole('radio', { checked: true })).toHaveAttribute(
      'value',
      'bereavement',
    );
    await expect(route.getByText('Specialist support team', { exact: true })).toBeVisible();
    await expect(
      route.getByText('General enquiries, answered by a person', { exact: true }),
    ).toHaveCount(0);

    await page.goto('/ai-solutions/approval-workflow-assistant/');
    const approval = page.getByRole('region', {
      name: 'Send three requests through the same rules',
    });
    await approval.getByRole('radio', { checked: true }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(approval.getByText('Line manager, then finance', { exact: true })).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(approval.getByText('Procurement review', { exact: true })).toBeVisible();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await expect(approval.getByText('Line manager', { exact: true })).toBeVisible();
    await expect(approval.getByText('Procurement review', { exact: true })).toHaveCount(0);
  });

  test('after leaving and coming back, the selected call and its result still agree', async ({
    page,
  }) => {
    await page.goto('/ai-solutions/inbound-call-routing/');
    const demo = page.getByRole('region', {
      name: 'Follow a call from first words to the right team',
    });
    await demo.getByText('Bereavement', { exact: true }).click();
    await expect(demo.getByText('Specialist support team', { exact: true })).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: 'Request a Demo' }).first().click();
    await expect(page).toHaveURL(/\/contact\//);
    await page.goBack();
    const checked = await demo.getByRole('radio', { checked: true }).getAttribute('value');
    const expected: Record<string, string> = {
      'charged-twice': 'Billing team',
      unclear: 'General enquiries, answered by a person',
      bereavement: 'Specialist support team',
    };
    await expect(demo.getByText(expected[checked ?? '']!, { exact: true })).toBeVisible();
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('pages still show their content, examples and links', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Practical AI.');
    await expect(
      page.getByText('Yes. Unopened items qualify within 14 days of delivery.'),
    ).toBeVisible();
    await expect(page.getByRole('tabpanel').getByRole('heading', { level: 3 })).toHaveText(
      capabilities[0]!.name,
    );
    await expect(page.getByRole('link', { name: /^Explore solution: / })).toHaveCount(4);
    await page.waitForTimeout(1500);
    const invisible = await page.$$eval(
      'main *',
      (nodes) => nodes.filter((node) => getComputedStyle(node).opacity === '0').length,
    );
    expect(invisible).toBe(0);

    await page.goto('/ai-solutions/');
    await expect(page.getByRole('link', { name: /^Explore solution: / })).toHaveCount(
      publicSolutions.length,
    );
    await page.goto('/ai-solutions/inbound-call-routing/');
    await expect(page.getByText('Billing team', { exact: true }).first()).toBeVisible();
  });
});

test.describe('identity of every solution and capability page', () => {
  test('each solution card and page shows its own name and its own image', async ({ page }) => {
    await page.goto('/ai-solutions/');
    for (const solution of publicSolutions) {
      const card = page.locator('article', {
        has: page.getByRole('link', { name: `Explore solution: ${solution.name}` }),
      });
      await expect(card.getByRole('heading', { level: 3 })).toHaveText(solution.name);
      await expect(card.locator('img')).toHaveAttribute(
        'src',
        `/images/visuals/stock-${solution.slug}-960.webp`,
      );
      await expect(
        card.getByRole('link', { name: `Explore solution: ${solution.name}` }),
      ).toHaveAttribute('href', `/ai-solutions/${solution.slug}/`);
    }
    for (const solution of publicSolutions) {
      await page.goto(`/ai-solutions/${solution.slug}/`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(solution.name);
      const main = page.getByRole('main');
      for (const heading of [
        'Problem and solution',
        'Key capabilities',
        'How it works',
        'Safeguards and limits',
        'Technology',
      ]) {
        await expect(main.getByRole('heading', { level: 2, name: heading })).toHaveCount(1);
      }
      const features = main
        .locator('section', {
          has: page.getByRole('heading', { level: 2, name: 'Key capabilities' }),
        })
        .getByRole('listitem');
      expect(await features.count()).toBe(solution.features.length);
      await expect(main.getByRole('link', { name: 'Request a Demo' })).toHaveCount(2);
      await expect(main.getByRole('link', { name: 'Discuss a Similar Solution' })).toHaveCount(2);
      await expect(page.locator('main figure img').first()).toHaveAttribute(
        'alt',
        visuals[solution.visual.image].alt,
      );
    }
  });

  test('each capability page shows its own name, value and image', async ({ page }) => {
    for (const capability of capabilities) {
      await page.goto(`/capabilities/${capability.id}/`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(capability.name);
      await expect(
        page.getByRole('main').getByText(capability.outcome, { exact: true }),
      ).toBeVisible();
      await expect(page.locator('main figure img').first()).toHaveAttribute(
        'alt',
        visuals[capability.image].alt,
      );
    }
  });
});

test.describe('capability selector on the home page', () => {
  const tablist = (page: Page) => page.getByRole('tablist', { name: 'Capabilities' });
  const panel = (page: Page) => page.getByRole('tabpanel');

  test('shows a capability with its image, name and value before any interaction', async ({
    page,
  }) => {
    await page.goto('/');
    const first = capabilities[0]!;
    await expect(tablist(page).getByRole('tab')).toHaveCount(capabilities.length);
    await expect(tablist(page).getByRole('tab', { selected: true })).toHaveCount(1);
    await expect(panel(page)).toHaveCount(1);
    await expect(panel(page).getByRole('heading', { level: 3 })).toHaveText(first.name);
    await expect(panel(page).getByText(first.outcome, { exact: true })).toBeVisible();
    await expect(
      tablist(page)
        .getByRole('tab', { selected: true })
        .getByRole('img', { name: visuals[first.image].alt }),
    ).toBeVisible();
  });

  test('every selection changes the name, image, value and link together', async ({ page }) => {
    await page.goto('/');
    for (const [index, capability] of capabilities.entries()) {
      const tab = tablist(page).getByRole('tab').nth(index);
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(page).toHaveURL(new RegExp(`\\?capability=${capability.id}$`));
      const shown = panel(page);
      await expect(shown).toHaveCount(1);
      await expect(shown.getByRole('heading', { level: 3 })).toHaveText(capability.name);
      await expect(shown.getByText(capability.outcome, { exact: true })).toBeVisible();
      await expect(tab.getByRole('img', { name: visuals[capability.image].alt })).toBeVisible();
      await expect(shown.getByRole('link', { name: /^How we build/ })).toHaveAttribute(
        'href',
        `/capabilities/${capability.id}/`,
      );
    }
  });

  test('rapid choices and a resize mid-change leave only the last choice showing', async ({
    page,
  }) => {
    await page.goto('/');
    const tabs = page.getByRole('tablist', { name: 'Capabilities' }).getByRole('tab');
    for (const index of [2, 5, 1, 6]) await tabs.nth(index).click();
    await page.setViewportSize({ width: 390, height: 844 });
    const last = capabilities[6]!;
    await expect(tabs.nth(6)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
    const panel = page.getByRole('tabpanel');
    await expect(panel.getByRole('heading', { level: 3 })).toHaveText(last.name);
    await expect(tabs.nth(6).locator('img')).toHaveAttribute('alt', visuals[last.image].alt);
    await expect(tabs).toHaveCount(capabilities.length);
    for (const tab of await tabs.all()) await expect(tab).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`capability=${last.id}`));
  });

  test('arrow keys, Home and End move the selection and focus', async ({ page }) => {
    await page.goto('/');
    const tabs = tablist(page).getByRole('tab');
    const last = capabilities.length - 1;
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(tabs.nth(last)).toBeFocused();
    await expect(panel(page).getByRole('heading', { level: 3 })).toHaveText(
      capabilities[last]!.name,
    );
    await page.keyboard.press('ArrowRight');
    await expect(tabs.first()).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(tabs.nth(last)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.first()).toHaveAttribute('tabindex', '0');
    await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1');
    await page.keyboard.press('Tab');
    await expect(panel(page)).toBeFocused();
  });

  test('a capability named in the address survives reload and Back; unknown ones fall back', async ({
    page,
  }) => {
    await page.goto('/?capability=knowledge-search');
    const selected = tablist(page).getByRole('tab', { selected: true });
    await expect(selected).toContainText('Knowledge Search');
    await page.reload();
    await expect(selected).toContainText('Knowledge Search');

    await panel(page)
      .getByRole('link', { name: /^How we build/ })
      .click();
    await expect(page).toHaveURL(/\/capabilities\/knowledge-search\/$/);
    await page.goBack();
    await expect(page).toHaveURL(/\?capability=knowledge-search$/);
    await expect(selected).toContainText('Knowledge Search');

    await page.goto('/?capability=not-a-capability');
    await expect(panel(page).getByRole('heading', { level: 3 })).toHaveText(capabilities[0]!.name);
  });
});

test.describe('images', () => {
  test('a missing image is replaced by its description and the links keep working', async ({
    page,
  }) => {
    await page.route('**/images/visuals/capability-voice-ai-*', (route) => route.abort());
    await page.goto('/');
    const shown = page.getByRole('tabpanel');
    const selected = page.getByRole('tab', { selected: true });
    await selected.scrollIntoViewIfNeeded();
    const fallback = selected.locator('[role="img"]');
    await expect(fallback).toHaveAttribute('aria-label', visuals['capability-voice-ai'].alt);
    await expect(selected.getByText('Image unavailable')).toBeVisible();
    await expect(page.locator('img[src*="capability-voice-ai"]')).toHaveCount(0);
    await shown.getByRole('link', { name: /^How we build/ }).click();
    await expect(page).toHaveURL(/\/capabilities\/voice-ai\/$/);
  });

  test('an image that fails before the page is interactive is replaced too', async ({ page }) => {
    // The lead image loads at once, usually before the scripts take over.
    await page.route('**/images/visuals/solution-call-routing-*', (route) => route.abort());
    await page.goto('/ai-solutions/inbound-call-routing/');
    const figure = page.locator('main figure').first();
    await expect(figure.locator('div[role="img"]')).toHaveAttribute(
      'aria-label',
      visuals['solution-call-routing'].alt,
    );
    await expect(figure.getByText('Image unavailable')).toBeVisible();
    await expect(figure.locator('img')).toHaveCount(0);
  });

  test('slow images never hold up reading or using the page', async ({ page }) => {
    await page.route('**/images/visuals/**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 6000));
      await route.continue().catch(() => undefined);
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const demo = page.getByRole('region', { name: 'Show where the answer came from' });
    await demo.getByText('What if I opened it?').click();
    await expect(demo.getByText('This clause only covers unopened items.')).toBeVisible();
    const tabs = page.getByRole('tablist', { name: 'Capabilities' }).getByRole('tab');
    await tabs.nth(3).click();
    await expect(page.getByRole('tabpanel').getByRole('heading', { level: 3 })).toHaveText(
      capabilities[3]!.name,
    );
    await expect(page.getByRole('link', { name: /^Explore solution: / }).first()).toBeVisible();
    // All of that worked before a single image had arrived.
    const arrived = await page.evaluate(
      () =>
        [...document.images].filter(
          (img) => img.src.includes('/images/visuals/') && img.naturalWidth > 0,
        ).length,
    );
    expect(arrived).toBe(0);
  });

  test('only the image a page leads with loads at once; the rest load lazily', async ({ page }) => {
    // A page with related solutions, so there are images below the fold.
    await page.goto('/ai-solutions/approval-workflow-assistant/');
    const lead = page.locator('main img').first();
    await expect(lead).toHaveAttribute('loading', 'eager');
    await expect(lead).toHaveAttribute('fetchpriority', 'high');
    const later = await page.$$eval('main img', (images) =>
      images.slice(1).map((image) => image.getAttribute('loading')),
    );
    expect(later.length).toBeGreaterThan(0);
    expect(new Set(later)).toEqual(new Set(['lazy']));

    await page.goto('/');
    const eager = await page.$$eval('main img[loading="eager"]', (images) => images.length);
    expect(eager).toBe(0);
  });

  test('no page shows the same image twice', async ({ page }) => {
    for (const path of [
      '/',
      '/capabilities/',
      '/ai-solutions/',
      '/capabilities/knowledge-search/',
    ]) {
      await page.goto(path);
      await scrollThrough(page);
      const sources = await page.$$eval('main img', (images) =>
        images.map((image) => (image.getAttribute('src') ?? '').replace(/-\d+\.webp$/, '')),
      );
      expect(new Set(sources).size, path).toBe(sources.length);
    }
  });
});

test.describe('evidence and approvals', () => {
  async function reviewNames() {
    const suffix = existsSync('src/content/case-studies/review-placeholders.local.ts')
      ? '.local'
      : '';
    const { reviewPlaceholders } = await import(
      '../../src/content/case-studies/review-placeholders' + suffix
    );
    const names = reviewPlaceholders.map(({ name }: { name: string }) => name) as string[];
    expect(names.length).toBeGreaterThan(0);
    return names;
  }

  test('the public build contains no review placeholder or unapproved client name', async () => {
    const names = await reviewNames();
    const leaks = builtTextFiles('out')
      .filter(
        ({ text }) => names.some((name) => text.includes(name)) || /Review build only/.test(text),
      )
      .map(({ file }) => file);
    expect(leaks).toEqual([]);
  });

  test('the review build labels its placeholders as not for publication', async () => {
    const names = await reviewNames();
    expect(existsSync('.review-build'), 'run npm run build:review first').toBe(true);
    const pages = builtTextFiles('.review-build').filter(({ file }) =>
      /^(index\.html|case-studies[\\/]index\.html)$/.test(file),
    );
    expect(pages).toHaveLength(2);
    for (const { file, text } of pages) {
      for (const name of names) expect(text, file).toContain(name);
      expect(text, file).toContain('Review build only: not for publication');
      expect(text, file).toContain('Client approval pending');
    }
  });

  test('with no approved work, the pages say so instead of showing claims', async ({ page }) => {
    await page.goto('/case-studies/');
    await expect(
      page.getByRole('heading', { name: 'No client case studies are published yet' }),
    ).toBeVisible();
    await expect(page.getByText('Illustrative example').first()).toBeVisible();
    await page.goto('/industries/');
    await expect(page.getByText('No industry pages are published yet')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Find solutions by team' })).toBeVisible();
  });
});

test.describe('catalogue and detail pages', () => {
  const chip = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

  test('a filtered catalogue survives opening a solution, reloading and going back', async ({
    page,
  }) => {
    const seen = watch(page);
    await page.goto('/ai-solutions/');
    await chip(page, 'Knowledge search').click();
    await expect(page).toHaveURL(/category=knowledge-search/);
    await page.getByRole('link', { name: 'Explore solution: Policy answer assistant' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Policy answer assistant');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Policy answer assistant');
    await page.goBack();
    await expect(page).toHaveURL(/\/ai-solutions\/\?category=knowledge-search$/);
    await expect(chip(page, 'Knowledge search')).toHaveAttribute('aria-pressed', 'true');
    expect(seen.errors).toEqual([]);
  });

  test('a capability page leads to the same solution and to the filtered catalogue', async ({
    page,
  }) => {
    await page.goto('/capabilities/knowledge-search/');
    await page.getByRole('link', { name: 'Explore solution: Policy answer assistant' }).click();
    await expect(page).toHaveURL(/\/ai-solutions\/policy-answer-assistant\/$/);
    await page.goBack();
    await page.getByRole('link', { name: 'See them in the catalogue' }).click();
    await expect(page).toHaveURL(/\/ai-solutions\/\?category=knowledge-search$/);
    await expect(chip(page, 'Knowledge search')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('status')).toContainText('Knowledge search');
  });

  test('a missing solution returns 404 with a way back', async ({ page }) => {
    const seen = watch(page, { expectNotFound: true });
    const response = await page.goto('/ai-solutions/retired-solution/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/This page isn.t available/);
    await page.getByRole('link', { name: 'Browse AI solutions' }).click();
    await expect(page).toHaveURL(/\/ai-solutions\/$/);
    expect(seen.errors).toEqual([]);
  });
});

test.describe('enquiry form', () => {
  test('interest follows the entry point, errors keep input, and nothing is sent', async ({
    page,
  }) => {
    const seen = watch(page);
    const interest = page.getByLabel('Solution of interest');

    await page.goto('/ai-solutions/policy-answer-assistant/');
    await page.getByRole('main').getByRole('link', { name: 'Request a Demo' }).first().click();
    await expect(page).toHaveURL(/intent=demo&solution=policy-answer-assistant/);
    await expect(interest).toHaveValue('policy-answer-assistant');
    await expect(page.getByRole('radio', { name: 'Request a demo' })).toBeChecked();

    await page.goto('/ai-solutions/inbound-call-routing/');
    await page
      .getByRole('main')
      .getByRole('link', { name: 'Discuss a Similar Solution' })
      .first()
      .click();
    await expect(interest).toHaveValue('inbound-call-routing');
    await expect(page.getByRole('radio', { name: 'Ask a question' })).toBeChecked();

    await page.getByRole('contentinfo').getByRole('link', { name: 'Talk to Our Team' }).click();
    await expect(interest).toHaveValue('general');

    const organisation = page.getByLabel('Organisation');
    const email = page.getByLabel('Work email');
    const message = page.getByLabel('Message');
    await organisation.fill('Example Retail Ltd');
    await email.fill('jane@');
    await message.fill('We would like to see this on our own returns handbook.');
    await page.getByRole('button', { name: 'Preview request' }).click();

    await expect(
      page.getByRole('alert').filter({ hasText: 'problem with your request' }),
    ).toBeFocused();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(
      page.getByText('Enter an email address in the format name@company.com.').first(),
    ).toBeVisible();
    await expect(organisation).toHaveValue('Example Retail Ltd');
    await expect(message).toHaveValue(/returns handbook/);

    await email.fill('jane@example.com');
    await expect(email).toHaveAttribute('aria-invalid', 'false');
    await page.getByRole('button', { name: 'Preview request' }).click();
    await expect(page.getByRole('heading', { name: 'Preview of your request' })).toBeFocused();
    await expect(page.getByText('Nothing has been sent.')).toBeVisible();

    await page.getByRole('button', { name: 'Edit request' }).click();
    await expect(organisation).toBeFocused();
    await expect(email).toHaveValue('jane@example.com');

    expect(seen.writes).toEqual([]);
    expect(
      seen.urls.filter((url) => url.includes('jane') || url.includes('Example%20Retail')),
    ).toEqual([]);
    expect(seen.errors).toEqual([]);
  });
});

test.describe('enquiry entry points and limits', () => {
  for (const solution of publicSolutions) {
    test(`both calls to action on ${solution.slug} prefill the form`, async ({ page }) => {
      const interest = page.getByLabel('Solution of interest');
      await page.goto(`/ai-solutions/${solution.slug}/`);
      await page.getByRole('main').getByRole('link', { name: 'Request a Demo' }).first().click();
      await expect(page).toHaveURL(new RegExp(`intent=demo&solution=${solution.slug}$`));
      await expect(interest).toHaveValue(solution.slug);
      await expect(page.getByRole('radio', { name: 'Request a demo' })).toBeChecked();

      await page.goto(`/ai-solutions/${solution.slug}/`);
      await page
        .getByRole('main')
        .getByRole('link', { name: 'Discuss a Similar Solution' })
        .first()
        .click();
      await expect(page).toHaveURL(new RegExp(`intent=question&solution=${solution.slug}$`));
      await expect(interest).toHaveValue(solution.slug);
      await expect(page.getByRole('radio', { name: 'Ask a question' })).toBeChecked();
    });
  }

  test('each limit accepts its maximum and rejects one character more', async ({ page }) => {
    const logged: string[] = [];
    page.on('console', (message) => logged.push(message.text()));
    const seen = watch(page);
    await page.goto('/contact/');
    const organisation = page.getByLabel('Organisation');
    const email = page.getByLabel('Work email');
    const message = page.getByLabel('Message');
    const preview = page.getByRole('button', { name: 'Preview request' });
    const emailOf = (length: number) => `${'a'.repeat(length - 12)}@example.com`;

    await organisation.fill('o'.repeat(121));
    await email.fill(emailOf(255));
    await message.fill('m'.repeat(2001));
    await preview.click();
    await expect(
      page.getByText('Keep the organisation name to 120 characters or fewer.').first(),
    ).toBeVisible();
    await expect(
      page.getByText('Enter an email address in the format name@company.com.').first(),
    ).toBeVisible();
    await expect(
      page.getByText('Keep the message to 2,000 characters or fewer.').first(),
    ).toBeVisible();

    await organisation.fill('o'.repeat(120));
    await email.fill(emailOf(254));
    await message.fill('m'.repeat(2000));
    await preview.click();
    await expect(page.getByRole('heading', { name: 'Preview of your request' })).toBeFocused();
    await expect(page.getByText('Nothing has been sent.')).toBeVisible();

    expect(seen.writes).toEqual([]);
    expect(logged.filter((text) => /aaaa|oooo|mmmm/.test(text))).toEqual([]);
    const stored = await page.evaluate(() => localStorage.length + sessionStorage.length);
    expect(stored).toBe(0);
    expect(await page.context().cookies()).toEqual([]);
  });

  test('an unknown or withheld solution in the address falls back to a general enquiry', async ({
    page,
  }) => {
    const interest = page.getByLabel('Solution of interest');
    await page.goto('/contact/?intent=demo&solution=not-a-solution');
    await expect(interest).toHaveValue('general');
    await expect(page.getByRole('radio', { name: 'Request a demo' })).toBeChecked();
    await page.goto('/contact/?intent=question&solution=policy-archive-assistant');
    await expect(interest).toHaveValue('general');
    await expect(page.getByRole('radio', { name: 'Ask a question' })).toBeChecked();

    await interest.selectOption('demand-forecasting');
    await page.getByRole('radio', { name: 'Request a demo' }).check();
    await expect(interest).toHaveValue('demand-forecasting');
  });
});

test.describe('keyboard and menus', () => {
  test('the skip link and capability menu work from the keyboard', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();

    const button = page.getByRole('button', { name: 'Capabilities' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const panel = page.locator(`[id="${await button.getAttribute('aria-controls')}"]`);
    await page.keyboard.press('Tab');
    await expect(panel.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('the original logo leads every section and the current section is marked', async ({
    page,
  }) => {
    const sections: [string, string][] = [
      ['/ai-solutions/', 'AI Solutions'],
      ['/ai-solutions/inbound-call-routing/', 'AI Solutions'],
      ['/industries/', 'Industries'],
      ['/case-studies/', 'Our work'],
      ['/approach/', 'Approach'],
      ['/about/', 'About'],
    ];
    for (const [path, label] of sections) {
      await page.goto(path);
      const banner = page.getByRole('banner');
      const logo = banner.getByRole('link', { name: 'CLAAPS home' }).locator('img');
      await expect(logo).toHaveAttribute('src', /\/brand\/claaps-logo\.png$/);
      const box = (await logo.boundingBox())!;
      expect(Math.abs(box.width / box.height - 913 / 273), path).toBeLessThan(0.05);
      await expect(
        banner
          .getByRole('navigation', { name: 'Main' })
          .getByRole('link', { name: label, exact: true }),
      ).toHaveAttribute('aria-current', 'page');
    }
  });

  test('the phone menu opens as a dialog and returns focus when closed', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const open = page.getByRole('button', { name: 'Open menu' });
    await open.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'AI Solutions', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  });
});

test.describe('accessibility rules (axe, WCAG 2.2 AA)', () => {
  const axe = async (page: Page) => {
    await settle(page);
    return new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
  };
  const summary = (violations: { id: string; nodes: unknown[] }[]) =>
    violations.map((violation) => `${violation.id} (${violation.nodes.length})`);

  for (const path of [
    '/',
    '/ai-solutions/',
    '/ai-solutions/policy-answer-assistant/',
    '/ai-solutions/inbound-call-routing/',
    '/ai-solutions/approval-workflow-assistant/',
    '/capabilities/',
    '/capabilities/knowledge-search/',
    '/industries/',
    '/case-studies/',
    '/approach/',
    '/about/',
    '/contact/',
    '/ai-solutions/retired-solution/',
  ]) {
    test(path, async ({ page }) => {
      await page.goto(path);
      await scrollThrough(page);
      expect(summary((await axe(page)).violations)).toEqual([]);
    });
  }

  test('catalogue empty state, form errors and request preview', async ({ page }) => {
    await page.goto('/ai-solutions/?q=no-such-solution');
    await expect(page.getByText('No solutions match these filters')).toBeVisible();
    expect(summary((await axe(page)).violations)).toEqual([]);

    await page.goto('/contact/');
    await page.getByRole('button', { name: 'Preview request' }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'problems with your request' }),
    ).toBeVisible();
    expect(summary((await axe(page)).violations)).toEqual([]);

    await page.getByLabel('Organisation').fill('Example Retail Ltd');
    await page.getByLabel('Work email').fill('jane@example.com');
    await page.getByLabel('Message').fill('A short message.');
    await page.getByRole('button', { name: 'Preview request' }).click();
    await expect(page.getByRole('heading', { name: 'Preview of your request' })).toBeVisible();
    expect(summary((await axe(page)).violations)).toEqual([]);
  });
});

test.describe('layout at different sizes', () => {
  const paths = [
    '/',
    '/ai-solutions/',
    '/ai-solutions/approval-workflow-assistant/',
    '/capabilities/',
    '/capabilities/knowledge-search/',
    '/industries/',
    '/case-studies/',
    '/approach/',
    '/contact/',
  ];

  for (const width of [320, 360, 375, 390, 768, 1024, 1440, 1920]) {
    test(`nothing scrolls sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of paths) {
        await page.goto(path);
        expect(await overflowX(page), `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }

  test.describe('at 200% zoom (a 1280px window shown at 640 CSS pixels)', () => {
    test.use({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });

    test('content reflows and the menu stays reachable', async ({ page }) => {
      for (const path of paths) {
        await page.goto(path);
        expect(await overflowX(page), path).toBeLessThanOrEqual(0);
        await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible();
      }
    });
  });

  test('a long solution name wraps without overflow on a narrow phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const longName =
      'Supplier onboarding, contract renewal and evidence-checking assistant for multi-site operations';
    for (const path of ['/ai-solutions/', '/ai-solutions/document-intake-review/']) {
      await page.goto(path);
      await page.evaluate((name) => {
        for (const heading of document.querySelectorAll('main h1, main article h3'))
          heading.textContent = name;
      }, longName);
      expect(await overflowX(page), path).toBeLessThanOrEqual(0);
    }
  });
});
