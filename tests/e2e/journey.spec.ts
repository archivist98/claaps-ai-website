import { expect, test } from '@playwright/test';
import { watch } from './support';

/** The main visitor journey, run in every configured browser. */
test('find a solution, try its example and preview a demo request', async ({ page }) => {
  const seen = watch(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore AI Solutions' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('AI solutions');

  await page.getByLabel('Search solutions').fill('call');
  await page.getByRole('link', { name: 'Explore solution: Inbound call routing' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Inbound call routing');

  const demo = page.getByRole('region', {
    name: 'Follow a call from first words to the right team',
  });
  await demo.getByText('Bereavement', { exact: true }).click();
  await expect(demo.getByText('A person takes over')).toBeVisible();
  await expect(demo.getByText('Specialist support team', { exact: true })).toBeVisible();

  await page.getByRole('main').getByRole('link', { name: 'Request a Demo' }).first().click();
  await expect(page.getByLabel('Solution of interest')).toHaveValue('inbound-call-routing');
  await page.getByLabel('Organisation').fill('Example Retail Ltd');
  await page.getByLabel('Work email').fill('jane@example.com');
  await page.getByLabel('Message').fill('We take around 2,000 calls a week.');
  await page.getByRole('button', { name: 'Preview request' }).click();
  await expect(page.getByText('Nothing has been sent.')).toBeVisible();

  expect(seen.errors).toEqual([]);
  expect(seen.failed).toEqual([]);
  expect(seen.writes).toEqual([]);
});
