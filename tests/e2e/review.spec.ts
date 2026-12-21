import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { builtTextFiles, builtRoutes, overflowX, watch } from './support';

// Deliberately independent of the component registry. Indices follow the signed-off catalogue.
const slugs = [
  'policy-answer-assistant',
  'inbound-call-routing',
  'approval-workflow-assistant',
  'document-intake-review',
  'candidate-shortlisting-support',
  'demand-forecasting',
];
const names = [
  'Policy answer assistant',
  'Inbound call routing',
  'Approval workflow assistant',
  'Document intake and review',
  'Candidate shortlisting support',
  'Demand forecasting',
];
const frames = [
  'policy-answer',
  'call-routing',
  'approval-routing',
  'document-intake',
  'candidate-criteria',
  'demand-forecast',
];
const families: [string, string, string, string, number[]][] = [
  ['voice-ai', 'Voice AI', '0F766E', 'DDF8F4', [1]],
  ['chatbots', 'AI Chatbots', '254BC9', 'E2EBFF', [0]],
  ['generative-ai', 'Generative AI', '92511D', 'FFF0DC', [2, 3, 4]],
  ['knowledge-search', 'Knowledge Search', '237044', 'E1F5E7', [0]],
  ['automation', 'Workflow Automation', '485465', 'E8EDF3', [1, 2, 3]],
  ['predictive-analytics', 'Predictive Analytics', '856300', 'FFF6CF', [5]],
  ['custom-ai', 'Custom AI Engineering', 'B71D32', 'FFE8EC', [4, 5]],
];
const rgb = (hex: string) =>
  'rgb(' +
  hex
    .match(/../g)!
    .map((c) => parseInt(c, 16))
    .join(', ') +
  ')';
function luminance(color: string) {
  const [r, g, b] = color
    .match(/\d+/g)!
    .map((n) => Number(n) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
function contrast(a: string, b: string, min = 4.5) {
  const x = luminance(a),
    y = luminance(b);
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  console.log(a, b, ratio.toFixed(2));
  expect(ratio).toBeGreaterThanOrEqual(min);
}
const shot = async (page: Page, label: string) => {
  const { width, height } = page.viewportSize()!;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: test.info().outputPath(width + 'x' + height + '-' + label + '.png'),
    animations: 'disabled',
  });
};
test.use({ reducedMotion: 'reduce' });
test('ten home areas, stage order, palette and keyboard focus', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header, main > section, footer')).toHaveCount(10);
  await expect(page.locator('#delivery-title')).toBeVisible();
  const stages = await page.locator('section[aria-labelledby="delivery-title"] h3').allInnerTexts();
  expect(
    stages.map((s) =>
      s
        .replace(/^Stage \d:\s*/, '')
        .trim()
        .toLowerCase(),
    ),
  ).toEqual(['discover', 'design', 'build', 'integrate', 'deploy & improve']);
  await expect(page.locator('main article h3')).toHaveText(names.slice(0, 4));
  const c = await page.evaluate(() => {
    const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
    const button = style('#hero-title ~ div a');
    return [
      style('body').backgroundColor,
      style('header').backgroundColor,
      style('h1').color,
      button.backgroundColor,
      button.color,
    ];
  });
  expect(c).toEqual(['D5DED6', 'E5E9DF', '1D342F', '286149', 'F8FAF1'].map(rgb));
  contrast(c[2]!, c[0]!);
  contrast(c[3]!, c[4]!);
  contrast(c[3]!, c[0]!);
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const link = page.getByRole('link', { name: 'Explore AI Solutions' });
  await expect(link).toBeFocused();
  const outline = await link.evaluate((el) => getComputedStyle(el).outlineColor);
  contrast(outline, c[0]!, 3);
  await expect(link).toHaveCSS('outline-style', 'solid');
  await page.setViewportSize({ width: 1024, height: 640 });
  await page.getByRole('button', { name: 'Capabilities' }).click();
  expect(await overflowX(page)).toBeLessThanOrEqual(0);
  await shot(page, 'menu');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open menu' }).click();
  await shot(page, 'menu');
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await link.click();
  await expect(page).toHaveURL(/ai-solutions\/$/);
});
for (const [width, height] of [
  [390, 844],
  [768, 1024],
  [1440, 900],
] as const) {
  test.describe('Explorer ' + width, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 1000 });
    test('every photo, selected accent, tint, detail, examples and return path', async ({
      page,
    }) => {
      await page.goto('/?capability=unknown');
      const panel = page.getByRole('tabpanel');
      const tabs = page.getByRole('tab');
      await expect(tabs).toHaveText(families.map(([, name]) => name));
      for (const [i, [id, label, accent, tint, records]] of families.entries()) {
        const tab = tabs.nth(i);
        if (width < 1000) await tab.tap();
        else await tab.click();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
        await expect(tab).toHaveAccessibleName(label);
        await expect(tab).toHaveCSS('background-color', rgb(tint));
        await expect(panel).toHaveCSS('border-top-color', rgb(accent));
        await expect(tab.locator('.chosen svg')).toBeVisible();
        const [color, bg] = await tab
          .locator('.chosen')
          .evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
        contrast(color!, bg!, width >= 768 ? 4.5 : 3);
        await expect(tab.locator('img')).toHaveAttribute(
          'src',
          '/images/visuals/capability-' + id + '-960.webp',
        );
        await expect(tab.locator('img')).toHaveAttribute('alt', /^Stock photograph: /);
        const images = page.locator('.explorer img');
        await expect(images).toHaveCount(7);
        await page.locator('#capabilities-title').evaluate((el) => el.scrollIntoView());
        await expect(page.locator('.explorer img[loading="lazy"]')).toHaveCount(7);
        await images.evaluateAll((els) =>
          Promise.all(els.map((el) => (el as HTMLImageElement).decode())),
        );
        for (const [w, h, count] of await images.evaluateAll((els) =>
          els.map(
            (el) =>
              [
                el.getBoundingClientRect().width,
                el.getBoundingClientRect().height,
                (el as HTMLImageElement).srcset.split(',').length,
              ] as const,
          ),
        )) {
          expect(Math.abs(w / h - 16 / 9)).toBeLessThan(0.015);
          expect(count).toBe(4);
        }
        await expect(panel.locator('.examples a')).toHaveText(records.map((n) => names[n]!));
        expect(await overflowX(page)).toBeLessThanOrEqual(0);
        await shot(page, id);
        if (width < 1000) {
          await panel.evaluate((el) => el.scrollIntoView({ block: 'center' }));
          await shot(page, id + '-detail');
        }
        if (width === 1440) {
          await panel.getByRole('link', { name: /How we build/ }).click();
          await expect(page).toHaveURL(new RegExp('/capabilities/' + id + '/$'));
          await expect(page.locator('main figure img').first()).toHaveAttribute(
            'src',
            new RegExp('capability-' + id + '-'),
          );
          await page.goBack();
          await expect(tab).toHaveAttribute('aria-selected', 'true');
          await page.goForward();
          await expect(page).toHaveURL(new RegExp('/capabilities/' + id + '/$'));
          await page.goBack();
          await expect(tab).toHaveAttribute('aria-selected', 'true');
        }
      }
    });
  });
}
test('catalogue records, independent filters, combined search, history and reset', async ({
  page,
}) => {
  const results = () =>
    page
      .locator('li[data-slug]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('data-slug')));
  await page.goto('/ai-solutions/');
  await expect.poll(results).toEqual(slugs);
  for (const [id, , , , records] of families) {
    await page.goto('/ai-solutions/?category=' + id);
    await expect.poll(results).toEqual(records.map((n) => slugs[n]));
    await expect(page.getByRole('status')).toContainText(String(records.length));
  }
  await page.goto('/ai-solutions/?category=automation&q=%20DOCUMENT%20%20INTAKE%20');
  await expect.poll(results).toEqual(['document-intake-review']);
  await page.reload();
  await expect.poll(results).toEqual(['document-intake-review']);
  await page.getByLabel('Search solutions').fill('neverthere');
  await expect.poll(results).toEqual([]);
  await shot(page, 'empty');
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect.poll(results).toEqual(slugs);
  for (const [n, slug] of slugs.entries()) {
    await page.getByRole('link', { name: 'Explore solution: ' + names[n] }).click();
    await expect(page).toHaveURL(new RegExp('/ai-solutions/' + slug + '/$'));
    await expect(page.locator('main h1')).toHaveText(names[n]!);
    await expect(page.locator('main figure img').first()).toHaveAttribute(
      'src',
      '/images/visuals/solution-' + frames[n] + '-960.webp',
    );
    await expect(page.locator('#technology')).toContainText('None are confirmed');
    await expect(page.locator('main')).toContainText('Illustrative example');
    const links = page.locator(
      'section[aria-labelledby="solution-title"] a[href^="/capabilities/"]',
    );
    expect(
      (await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).sort(),
    ).toEqual(
      families
        .filter((f) => f[4].includes(n))
        .map((f) => '/capabilities/' + f[0] + '/')
        .sort(),
    );
    await page.goBack();
    await expect.poll(results).toEqual(slugs);
  }
});
test('review export privacy, metadata, structured data and response boundaries', async ({
  page,
}) => {
  for (const route of builtRoutes('out')) {
    const html = readFileSync('out' + route + 'index.html', 'utf8');
    expect(html.includes('property="og:title"'), route).toBeTruthy();
    expect(html.includes('name="twitter:card"'), route).toBeTruthy();
    expect(html.includes('rel="canonical"'), route).toBeFalsy();
    expect(html.includes('"@type":"Organization"'), route).toBeTruthy();
  }
  const leaks = builtTextFiles('out').filter(({ text }) =>
    /BEGIN (RSA |EC )?PRIVATE KEY|AKIA[A-Z0-9]{16}|sk-[A-Za-z0-9]{32,}|https?:\/\/(localhost|127\.0\.0\.1):\d+|[A-Z]:\\\\Users\\\\|salesforce partner/i.test(
      text,
    ),
  );
  expect(leaks.map((x) => x.file)).toEqual([]);
  const res = await page.goto('/contact/');
  expect(res?.headers()['content-security-policy']).toContain("form-action 'none'");
  await expect(page.locator('footer img')).toHaveAttribute('src', '/brand/claaps-logo.png');
});
test('mobile validation, preview, edit and reset stay local', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const seen = watch(page);
  const consoleLines: string[] = [];
  page.on('console', (msg) => consoleLines.push(msg.text()));
  await page.goto('/contact/?intent=bogus&solution=unknown');
  await expect(page.getByRole('radio', { name: 'Ask a question' })).toBeChecked();
  const org = page.getByLabel('Organisation'),
    email = page.getByLabel('Work email'),
    message = page.getByLabel('Message');
  for (const field of [org, email, message]) await field.fill('   ');
  const preview = page.getByRole('button', { name: 'Preview request' });
  await preview.click();
  await expect(page.getByRole('alert').first()).toBeFocused();
  await shot(page, 'required');
  for (const field of [org, email, message])
    await expect(field).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel('Solution of interest').selectOption('demand-forecasting');
  await org.fill('  SandboxMarker  ');
  await email.fill('marker17@example.com');
  await message.fill('  <b>TestMarker</b>  ');
  await preview.click();
  await expect(page.getByText('Nothing has been sent.')).toBeVisible();
  await expect(page.locator('dd')).toHaveText([
    'Ask a question',
    'Demand forecasting',
    'SandboxMarker',
    'marker17@example.com',
    '<b>TestMarker</b>',
  ]);
  await shot(page, 'preview');
  await page.getByRole('button', { name: 'Edit request' }).click();
  await preview.click();
  await page.getByRole('button', { name: 'Clear and start again' }).click();
  await expect(org).toHaveValue('');
  await expect(message).toHaveValue('');
  await page.reload();
  await expect(email).toHaveValue('');
  expect(
    await page.evaluate(async () => [
      localStorage.length,
      sessionStorage.length,
      (await indexedDB.databases()).length,
      document.cookie,
    ]),
  ).toEqual([0, 0, 0, '']);
  expect(seen.writes).toEqual([]);
  expect(seen.errors).toEqual([]);
  expect(
    [...seen.urls, ...consoleLines].filter((x) => /SandboxMarker|marker17|TestMarker/i.test(x)),
  ).toEqual([]);
});
test('mobile policy source follows support and handover', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const demo = page.getByRole('region', { name: 'Show where the answer came from' });
  await demo.locator('summary').click();
  await expect(demo.locator('mark')).toHaveText(
    'Unopened items may be returned within 14 days of delivery.',
  );
  await demo.getByRole('radio').first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(demo.locator('mark')).toHaveCount(0);
  await expect(demo.getByText('Source: Returns §2')).toHaveCount(0);
  await demo.getByRole('button', { name: 'Hand over to a person' }).click();
  await demo.getByText('Passed to the returns team').scrollIntoViewIfNeeded();
  await shot(page, 'handover');
  await page.reload();
  await expect(demo.getByRole('radio').first()).toBeChecked();
  await expect(demo.getByText('Source: Returns §2')).toBeVisible();
});
for (const [slug, cases] of [
  [
    'inbound-call-routing',
    [
      [
        'charged twice',
        'Order placed last week',
        'Billing team',
        'duplicate charge on last week’s order',
      ],
      [
        'spoke to someone',
        'Below your threshold',
        'General enquiries, answered by a person',
        'clarifying question',
      ],
      ['passed away', 'On your sensitive list', 'Specialist support team', 'trained person'],
    ],
  ],
  [
    'approval-workflow-assistant',
    [
      ['Standard laptop', 'Within the line manager’s limit', 'Line manager', 'Sent for approval'],
      [
        'Annual subscription',
        'Above the line manager’s limit',
        'Line manager, then finance',
        'Two approvals are required',
      ],
      [
        'Catering',
        'Supplier registration details missing',
        'Procurement review',
        'asked for the supplier’s details',
      ],
    ],
  ],
] as const) {
  test('keyboard routing checks, refresh and mobile ' + slug, async ({ page }) => {
    await page.goto('/ai-solutions/' + slug + '/');
    const demo = page.locator('#example section');
    const radios = demo.getByRole('radio');
    for (const i of [0, 1, 2, 1, 0, 2]) {
      await page.setViewportSize({ width: i === 1 ? 360 : 390, height: 844 });
      await radios.nth(i).focus();
      await page.keyboard.press('Space');
      await expect(radios.nth(i)).toBeChecked();
      for (const text of cases[i]!) await expect(demo).toContainText(text);
      for (const [j, other] of cases.entries())
        if (j !== i) await expect(demo.getByText(other[2], { exact: true })).toHaveCount(0);
      expect(await overflowX(page)).toBeLessThanOrEqual(0);
      await demo.locator('[aria-live]').evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await shot(page, slug + i);
    }
    await page.reload();
    await expect(radios.first()).toBeChecked();
    await expect(demo).toContainText(cases[0][2]);
  });
}
test('additional contrast and semantics on all other records and mobile menu', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const route of [
    ...slugs.slice(3).map((id) => '/ai-solutions/' + id + '/'),
    ...families.map(([id]) => '/capabilities/' + id + '/'),
    '/',
  ]) {
    await page.goto(route);
    if (route === '/') await page.getByRole('button', { name: 'Open menu' }).click();
    expect(await overflowX(page), route).toBeLessThanOrEqual(0);
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      route,
    ).toEqual([]);
  }
});

test('every gallery photo recovers from a missing resource and navigation stays operable', async ({
  page,
}) => {
  await page.route('**/images/visuals/capability-*.webp', (route) => route.abort());
  await page.goto('/');
  for (const [i, [id]] of families.entries()) {
    await page.getByRole('tab').nth(i).click();
    const panel = page.getByRole('tabpanel');
    await panel.scrollIntoViewIfNeeded();
    await expect(page.getByRole('tab').nth(i).getByRole('img')).toHaveAccessibleName(
      /^Stock photograph/,
    );
    await expect(page.getByRole('tab').nth(i).getByText('Image unavailable')).toBeVisible();
    await expect(panel.getByRole('link', { name: /How we build/ })).toHaveAttribute(
      'href',
      '/capabilities/' + id + '/',
    );
  }
  await shot(page, 'missing-photo');
  expect((await page.goto('/capabilities/absent/'))?.status()).toBe(404);
  await page.getByRole('link', { name: 'Browse AI solutions' }).click();
  await expect(page).toHaveURL(new RegExp('ai-solutions/$'));
});
test('all direct links resolve to matching selected panels, retaining URL context', async ({
  page,
}) => {
  for (const [i, [id]] of families.entries()) {
    await page.goto('/?capability=' + id + '&context=review#capabilities-title');
    await expect(page.getByRole('tab').nth(i)).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('tab').nth(i).press('ArrowLeft');
    await expect(page).toHaveURL(
      new RegExp('capability=' + families[(i + 6) % 7]![0] + '&context=review#capabilities-title$'),
    );
  }
});
