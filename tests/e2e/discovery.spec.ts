import { test, expect, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { watch, overflowX } from './support';

function contrast(a: string, b: string) {
  const lightness = (rgb: string) =>
    rgb
      .match(/\d+/g)!
      .slice(0, 3)
      .reduce((sum, v, i) => {
        const x = Number(v) / 255;
        return (
          sum +
          [0.2126, 0.7152, 0.0722][i]! * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
        );
      }, 0);
  const values = [lightness(a), lightness(b)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
}
const capabilities = [
  ['voice-ai', 'Voice AI', 'Reschedule the visit', 'Check urgency first'],
  ['chatbots', 'AI Chatbots', 'Ask for the order reference', 'Start a delivery enquiry'],
  ['generative-ai', 'Generative AI', 'A plain-language update', 'A shift handover'],
  ['knowledge-search', 'Knowledge Search', 'Travel guide · §4', 'No supporting passage'],
  ['automation', 'Workflow Automation', 'Ready for accounts', 'Hold for the buyer'],
  ['predictive-analytics', 'Predictive Analytics', '80–95 enquiries', '110–140 enquiries'],
  ['custom-ai', 'Custom AI Engineering', 'One compatible seal', 'Ask for the serial plate'],
] as const;
const solutions = [
  ['policy-answer-assistant', 'Eligible under Returns §2', 'Ask a returns specialist'],
  ['inbound-call-routing', 'Billing team', 'General enquiries', 'Specialist support'],
  [
    'approval-workflow-assistant',
    'Line manager',
    'Line manager, then finance',
    'Procurement review',
  ],
  ['document-intake-review', 'PO 4182 · ready to check', 'One field needs review'],
  ['candidate-shortlisting-support', 'Evidence in the CV', 'A question for the recruiter'],
  ['demand-forecasting', '920–1,040 orders', '1,180–1,420 orders'],
] as const;
const toggle = (p: Page) => p.getByRole('button', { name: 'Dark mode' });
async function verifyImage(card: Locator, id: string) {
  const img = card.locator('img');
  await img.scrollIntoViewIfNeeded();
  await img.evaluate((el) => (el as HTMLImageElement).decode());
  const data = await img.evaluate((el: HTMLImageElement) => [
    el.currentSrc.split('/').pop(),
    el.srcset.split(',').length,
    el.naturalWidth / el.naturalHeight,
  ]);
  expect(data[0]).toMatch(new RegExp('^' + id + '-(640|960|1280|1600).webp$'));
  expect(data[1]).toBe(4);
  expect(data[2]).toBeCloseTo(16 / 9, 1);
  await expect(img).toHaveAttribute('alt', /^Stock photograph: /);
  await expect(img).toBeVisible();
}
async function exercise(area: Locator, results: readonly string[], touch: boolean) {
  const options = area.getByRole('radio');
  await expect(options).toHaveCount(results.length);
  await expect(area.getByText(/Illustrative example · Fictional data/)).toBeVisible();
  const copy = new Set();
  const box = area.locator('.scenario');
  const initial = await box.evaluate((el) => el.clientHeight);
  for (const i of [...results.keys(), 0]) {
    if (touch) await area.locator('label').nth(i).tap();
    else if (i === 0) await options.first().press('Space');
    else await options.nth(i - 1).press('ArrowRight');
    await expect(options.nth(i)).toBeChecked();
    await expect(area.locator('.scenario-result strong:visible')).toHaveText(results[i]!);
    copy.add(await area.locator('.scenario-result p:visible').innerText());
    expect(await box.evaluate((el) => el.clientHeight)).toBe(initial);
  }
  expect(copy.size).toBe(results.length);
}
async function checkCard(card: Locator, accents: Set<string>) {
  const mark = card.locator('.chosen');
  await expect(mark).toBeVisible();
  const accent = await mark.evaluate((el) => getComputedStyle(el).backgroundColor);
  const checkInk = await mark.evaluate((el) => getComputedStyle(el).color);
  const base = await card.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(contrast(checkInk, accent)).toBeGreaterThanOrEqual(3);
  expect(contrast(accent, base)).toBeGreaterThanOrEqual(3);
  accents.add(accent);
  await expect(card).toHaveCSS('box-shadow', new RegExp('2px'));
  expect(await card.evaluate((el) => getComputedStyle(el).boxShadow)).toContain(accent);
  await expect(mark).toHaveCSS('animation-name', 'none');
}
for (const [width, height] of [
  [390, 844],
  [768, 1024],
  [1440, 900],
] as const) {
  const touch = width < 1000;
  test.describe(width + 'px', () => {
    test.use({
      viewport: { width, height },
      hasTouch: touch,
      reducedMotion: 'reduce',
      colorScheme: 'dark',
    });
    test('manual theme survives navigation and reload, eight menu destinations', async ({
      page,
    }) => {
      const seen = watch(page);
      await page.goto('/');
      const assertTheme = async (dark: boolean) => {
        await expect(toggle(page)).toHaveAttribute('aria-pressed', String(dark));
        await expect(page.locator('body')).toHaveCSS(
          'background-color',
          dark ? 'rgb(37, 42, 43)' : 'rgb(213, 222, 214)',
        );
        await expect(page.locator('header')).toHaveCSS(
          'background-color',
          dark ? 'rgb(50, 58, 57)' : 'rgb(229, 233, 223)',
        );
        await expect(page.locator('h1')).toHaveCSS(
          'color',
          dark ? 'rgb(231, 230, 217)' : 'rgb(29, 52, 47)',
        );
        await expect(
          page.getByRole('banner').getByRole('link', { name: 'Request a Demo' }),
        ).toHaveCSS('background-color', dark ? 'rgb(225, 185, 105)' : 'rgb(40, 97, 73)');
      };
      await assertTheme(false);
      expect(await page.evaluate(() => localStorage.length)).toBe(0);
      if (touch) await toggle(page).tap();
      else await toggle(page).press('Space');
      await assertTheme(true);
      await page.reload();
      await assertTheme(true);
      await page.emulateMedia({ colorScheme: 'light' });
      await page
        .getByRole('button', { name: touch ? 'Open menu' : 'Capabilities', exact: true })
        .click();
      const menu = page.locator(touch ? 'dialog[open] nav ul ul' : '.menu-panel ul');
      const links = menu.getByRole('link');
      await expect(links).toHaveText([...capabilities.map((c) => c[1]), 'Explore 7 capabilities']);
      for (const [i, [id]] of capabilities.entries())
        await expect(links.nth(i)).toHaveAttribute('href', '/capabilities/' + id + '/');
      await links.last().click();
      await expect(page).toHaveURL(/\/capabilities\/$/);
      await assertTheme(true);
      await page.getByRole('tab').nth(4).click();
      await page
        .getByRole('tabpanel')
        .getByRole('link', { name: /How we build/ })
        .click();
      await expect(page).toHaveURL(/\/automation\/$/);
      await assertTheme(true);
      await toggle(page).click();
      await page.reload();
      await assertTheme(false);
      expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({ 'claaps-theme': 'light' });
      expect(seen.errors).toEqual([]);
    });
    for (const theme of ['light', 'dark']) {
      test(
        theme + ' all thirteen photos, selections, scenarios, keyboard or touch, enquiry links',
        async ({ page }) => {
          test.setTimeout(60000);
          const seen = watch(page);
          const accents = new Set<string>();
          await page.goto('/capabilities/');
          if (theme === 'dark') await toggle(page).click();
          for (const [i, [id, , ...results]] of capabilities.entries()) {
            const card = page.getByRole('tab').nth(i);
            if (touch) await card.tap();
            else await card.press('Enter');
            await verifyImage(card, 'capability-' + id);
            await checkCard(card, accents);
            await exercise(page.getByRole('tabpanel'), results, touch);
            await expect(
              page.getByRole('tabpanel').getByRole('link', { name: /How we build/ }),
            ).toHaveAttribute('href', '/capabilities/' + id + '/');
            expect(await overflowX(page)).toBeLessThanOrEqual(0);
          }
          await page.goto('/ai-solutions/');
          for (const [slug, ...results] of solutions) {
            const card = page.locator('li[data-slug="' + slug + '"] article');
            await verifyImage(card, 'stock-' + slug);
            const cardWidth = await card.evaluate((el) => el.clientWidth);
            const btn = card.locator('.try-example');
            if (touch) await card.tap({ position: { x: 50, y: 45 } });
            else await btn.press('Enter');
            const dialog = page.getByRole('dialog');
            await expect(dialog).toBeVisible();
            expect(await card.evaluate((el) => el.clientWidth)).toBe(cardWidth);
            await exercise(dialog, results, touch);
            await expect(dialog.getByRole('link', { name: 'View full solution' })).toHaveAttribute(
              'href',
              '/ai-solutions/' + slug + '/#example',
            );
            await expect(dialog.getByRole('link', { name: 'Request a Demo' })).toHaveAttribute(
              'href',
              '/contact/?intent=demo&solution=' + slug,
            );
            expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
            if (touch) await dialog.getByRole('button', { name: 'Close example' }).tap();
            else {
              await page.keyboard.press('Escape');
              await expect(btn).toBeFocused();
            }
            await expect(page.locator('article[data-selected=true]')).toHaveCount(1);
            await checkCard(card, accents);
            await verifyImage(card, 'stock-' + slug);
            await expect(card.getByRole('link')).toHaveAttribute(
              'href',
              '/ai-solutions/' + slug + '/',
            );
          }
          expect(accents.size).toBe(13);
          await page.locator('.try-example').last().click();
          await page.getByRole('dialog').getByRole('link', { name: 'Request a Demo' }).click();
          await expect(page.getByLabel('Solution of interest')).toHaveValue('demand-forecasting');
          await expect(page.getByLabel('Request a demo', { exact: true })).toBeChecked();
          expect(seen.errors).toEqual([]);
          expect(seen.writes).toEqual([]);
          expect(seen.failed).toEqual([]);
        },
      );
    }
  });
}
test('dark mode axe including dialog, mobile errors and menu', async ({ page }) => {
  test.setTimeout(65000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await toggle(page).click();
  for (const route of [
    '/',
    '/capabilities/',
    '/ai-solutions/',
    '/ai-solutions/policy-answer-assistant/',
    '/ai-solutions/inbound-call-routing/',
    '/ai-solutions/approval-workflow-assistant/',
    '/ai-solutions/document-intake-review/',
    '/ai-solutions/candidate-shortlisting-support/',
    '/ai-solutions/demand-forecasting/',
    '/about/',
    '/approach/',
    '/industries/',
    '/case-studies/',
    ...capabilities.map(([slug]) => '/capabilities/' + slug + '/'),
    '/contact/',
    'menu',
  ]) {
    if (route === 'menu') {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.getByRole('button', { name: 'Open menu' }).click();
    } else await page.goto(route);
    if (route === '/ai-solutions/') await page.locator('.try-example').nth(4).click();
    if (route === '/contact/') {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.getByRole('button', { name: 'Preview request' }).click();
    }
    await expect(page.locator('.theme-toggle')).toHaveAttribute('aria-pressed', 'true');
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect
      .soft(
        report.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
        route,
      )
      .toEqual([]);
  }
});
test('fine pointer feedback, visible focus, and reduced motion', async ({ page }) => {
  await page.goto('/capabilities/');
  for (const selector of ['.gallery button', '.solution-tile']) {
    if (selector === '.solution-tile') await page.goto('/ai-solutions/');
    const card = page.locator(selector).nth(1);
    await card.hover();
    await expect(card.locator('img')).not.toHaveCSS('transform', 'none');
    await expect(card).not.toHaveCSS('transform', 'none');
    await card.click({ position: { x: 55, y: 30 } });
    await expect(card).toHaveCSS('animation-name', 'settle-card');
    if (selector === '.solution-tile') await page.keyboard.press('Escape');
    else await card.press('ArrowLeft');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await card.hover();
    await expect(card).toHaveCSS('transform', 'none');
    await expect(card.locator('img')).toHaveCSS('transform', 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
});
test('storage disabled, missing solution photo and reachable example', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('disabled');
      },
    }),
  );
  await page.route('**/stock-document-intake-review-*.webp', (r) => r.abort());
  await page.goto('/ai-solutions/');
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
  const card = page.locator('li[data-slug="document-intake-review"] article');
  await card.scrollIntoViewIfNeeded();
  await expect(card.getByText('Image unavailable')).toBeVisible();
  await card.locator('button').click();
  await page.getByRole('dialog').getByRole('link', { name: 'View full solution' }).click();
  await expect(page).toHaveURL(/document-intake-review\/#example$/);
  await expect(page.locator('#example .scenario')).toBeVisible();
});
test('keyboard focus contrasts in both themes, including the selected card and scenario', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/capabilities/');
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') await toggle(page).press('Enter');
    const card = page.getByRole('tab', { selected: true });
    await card.press('ArrowRight');
    await expect(card).toBeFocused();
    const box = page.getByRole('tabpanel').locator('.scenario');
    await box.getByRole('radio').first().press('ArrowRight');
    await expect(box.getByRole('radio').nth(1)).toBeFocused();
    const label = box.locator('label').nth(1);
    await expect(label).toHaveCSS('outline-style', 'solid');
    const colors = await label.evaluate((el) => [
      getComputedStyle(el).outlineColor,
      getComputedStyle(el.closest('.scenario')!).backgroundColor,
      getComputedStyle(el).color,
      getComputedStyle(el).backgroundColor,
    ]);
    expect(contrast(colors[0]!, colors[1]!)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors[2]!, colors[3]!)).toBeGreaterThanOrEqual(4.5);
    console.log(
      mode,
      'rendered focus ratio',
      contrast(colors[0]!, colors[1]!).toFixed(2),
      'action label ratio',
      contrast(colors[2]!, colors[3]!).toFixed(2),
    );
    await page.goto('/ai-solutions/');
    const first = page.locator('.solution-tile').first();
    await first.locator('.try-example').press('Enter');
    await page.keyboard.press('Escape');
    await expect(first).toHaveCSS('outline-style', 'solid');
    await page.goto('/capabilities/');
  }
});
test('dark enquiry keeps only the theme after preview, reload and back', async ({ page }) => {
  const seen = watch(page);
  await page.goto('/contact/?intent=demo&solution=inbound-call-routing');
  await toggle(page).click();
  await page.getByLabel('Organisation').fill('Sample Team');
  await page.getByLabel('Work email').fill('sample@example.com');
  await page.getByLabel('Message').fill('Routing demonstration');
  await page.getByRole('button', { name: 'Preview request' }).click();
  await expect(page.getByText('Nothing has been sent.')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Organisation')).toHaveValue('');
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('banner').getByRole('link', { name: 'CLAAPS home' }).click();
  await expect(page).toHaveURL(/4383\/$/);
  await page.goBack();
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
  expect(
    await page.evaluate(() => [{ ...localStorage }, sessionStorage.length, document.cookie]),
  ).toEqual([{ 'claaps-theme': 'dark' }, 0, '']);
  expect(seen.writes).toEqual([]);
  expect(seen.errors).toEqual([]);
});
