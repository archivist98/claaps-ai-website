import { expect, test, type Page } from '@playwright/test';
import { brokenLinks, builtTextFiles, watch } from './support';

/**
 * Checks against .fixture-build/, built from tests/fixtures/solutions.ts:
 * A "Policy finder" and B "Call routing" are public; C "Policy archive
 * assistant" is withheld.
 */
const ROOT = '.fixture-build';

const results = (page: Page) =>
  page
    .getByRole('link', { name: /^Explore solution: / })
    .evaluateAll((links) =>
      links.map((link) => link.getAttribute('aria-label')?.replace('Explore solution: ', '')),
    );

test('search, capability filter and reset follow the agreed sequence', async ({ page }) => {
  const seen = watch(page);
  await page.goto('/ai-solutions/');
  await page.getByLabel('Search solutions').fill('  PoLiCy  ');
  await expect.poll(() => results(page)).toEqual(['Policy finder']);

  await page.getByRole('button', { name: 'Voice AI', exact: true }).click();
  await expect.poll(() => results(page)).toEqual([]);
  await expect(page.getByText('No solutions match these filters')).toBeVisible();

  await page.getByRole('button', { name: 'Clear the search' }).click();
  await expect.poll(() => results(page)).toEqual(['Call routing']);

  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect.poll(() => results(page)).toEqual(['Policy finder', 'Call routing']);
  await expect(page).toHaveURL(/\/ai-solutions\/$/);
  expect(seen.errors).toEqual([]);
});

test('a filtered result keeps its filter through detail, reload and back', async ({ page }) => {
  await page.goto('/ai-solutions/?q=policy');
  await expect.poll(() => results(page)).toEqual(['Policy finder']);
  await page.getByRole('link', { name: 'Explore solution: Policy finder' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Policy finder');
  await page.reload();
  await page.goBack();
  await expect(page).toHaveURL(/\?q=policy$/);
  await expect(page.getByLabel('Search solutions')).toHaveValue('policy');
  await expect.poll(() => results(page)).toEqual(['Policy finder']);

  await page.goto('/capabilities/knowledge-search/');
  await page.getByRole('link', { name: 'Explore solution: Policy finder' }).click();
  await expect(page).toHaveURL(/\/ai-solutions\/policy-finder\/$/);
});

test('enquiry interest follows A, then B, then general contact', async ({ page }) => {
  const interest = page.getByLabel('Solution of interest');
  await page.goto('/ai-solutions/policy-finder/');
  await page.getByRole('main').getByRole('link', { name: 'Request a Demo' }).first().click();
  await expect(interest).toHaveValue('policy-finder');

  await page.goto('/ai-solutions/call-routing/');
  await page.getByRole('main').getByRole('link', { name: 'Request a Demo' }).first().click();
  await expect(interest).toHaveValue('call-routing');

  await page.getByRole('contentinfo').getByRole('link', { name: 'Talk to Our Team' }).click();
  await expect(interest).toHaveValue('general');
  await expect(interest.locator('option')).toHaveText([
    'General enquiry',
    'Policy finder',
    'Call routing',
  ]);
});

test('the withheld record C appears nowhere', async ({ page }) => {
  const leaks = builtTextFiles(ROOT)
    .filter(({ text }) =>
      /policy-archive-assistant|Policy archive assistant|Archived versions of a policy/i.test(text),
    )
    .map(({ file }) => file);
  expect(leaks).toEqual([]);

  const seen = watch(page, { expectNotFound: true });
  const response = await page.goto('/ai-solutions/policy-archive-assistant/');
  expect(response?.status()).toBe(404);

  await page.goto('/ai-solutions/?q=archive');
  await expect.poll(() => results(page)).toEqual([]);
  await page.goto('/ai-solutions/?category=knowledge-search');
  await expect.poll(() => results(page)).toEqual(['Policy finder']);
  expect(seen.errors).toEqual([]);
});

test('no page in the fixture build links to a missing page', () => {
  expect(brokenLinks(ROOT)).toEqual([]);
});

/*
 * Evidence fixtures (tests/fixtures/evidence.ts): study D is approved with a
 * named client; E has no recorded approval and F names no client; industry G
 * is approved and lists A and the withheld C; industry H is not approved.
 */
test('only the approved case study is published, on Our work and the home page', async ({
  page,
}) => {
  await page.goto('/case-studies/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Case studies');
  await expect(page.getByRole('heading', { name: /Approved fixture study/ })).toBeVisible();
  await expect(page.getByText('Fixture Client One')).toBeVisible();
  await expect(page.getByText(/Fixture retrieval/)).toBeVisible();
  await expect(page.getByText(/Fixture policy lookup/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Related solution: Policy finder' })).toBeVisible();

  await page.goto('/');
  const work = page.getByRole('region', { name: 'Client work, approved for publication' });
  await expect(work.getByRole('heading', { name: 'Approved fixture study' })).toBeVisible();
  await work.getByRole('link', { name: 'Read the case study' }).click();
  await expect(page).toHaveURL(/\/case-studies\/#fixture-approved-study$/);

  const leaks = builtTextFiles(ROOT)
    .filter(({ text }) =>
      /Unapproved fixture study|Anonymous fixture study|Fixture Client Two|Unapproved fixture industry|Must never be published/.test(
        text,
      ),
    )
    .map(({ file }) => file);
  expect(leaks).toEqual([]);
});

test('an approved industry links only to public solutions', async ({ page }) => {
  await page.goto('/industries/');
  const industry = page.locator('#fixture-industry');
  await expect(industry.getByRole('heading', { name: 'Fixture industry' })).toBeVisible();
  await expect(industry.getByRole('link')).toHaveText(['Policy finder']);
  await expect(page.getByText('No industry pages are published yet')).toHaveCount(0);
});
