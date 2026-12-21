import { expect, test } from '@playwright/test';
import { settle } from './support';

/*
 * Timing checks. The `timing` project runs this file after every other
 * project has finished, one test at a time, so the measurements are not
 * distorted by other tests competing for the same CPU and graphics card.
 * Results are for this computer and the local server, not real devices.
 */
test.describe.configure({ mode: 'default' });

test.describe('loading behaviour (measured on this computer, local server)', () => {
  test('home and a rich detail page do not shift while loading', async ({ page }) => {
    for (const path of ['/', '/ai-solutions/policy-answer-assistant/']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1200);
      const shift = await page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            let total = 0;
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries() as (PerformanceEntry & {
                value: number;
                hadRecentInput: boolean;
              })[]) {
                if (!entry.hadRecentInput) total += entry.value;
              }
            }).observe({ type: 'layout-shift', buffered: true });
            setTimeout(() => resolve(total), 200);
          }),
      );
      test.info().annotations.push({
        type: 'Cumulative layout shift',
        description: `${path}: ${shift.toFixed(4)}`,
      });
      console.log('Layout shift', page.url(), shift);
      expect(shift).toBeLessThan(0.1);
    }
  });

  test('example controls respond without delay', async ({ page }) => {
    // Measured once each page has finished loading and its entrance motion has ended.
    const observe = async () => {
      await settle(page);
      await page.evaluate(() => {
        const store: number[] = [];
        (window as unknown as { __durations: number[] }).__durations = store;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) store.push(entry.duration);
        }).observe({
          type: 'event',
          durationThreshold: 16,
          buffered: true,
        } as PerformanceObserverInit);
      });
    };
    const slowestSoFar = async () => {
      await page.waitForTimeout(300);
      return page.evaluate(() =>
        Math.max(0, ...(window as unknown as { __durations: number[] }).__durations),
      );
    };

    await page.goto('/');
    await observe();
    const answer = page.getByRole('region', { name: 'Show where the answer came from' });
    const tabs = page.getByRole('tablist', { name: 'Capabilities' }).getByRole('tab');
    for (let round = 0; round < 3; round += 1) {
      await answer.getByText('What if I opened it?').click();
      await answer.getByText('Can I return an unopened item ten days after delivery?').click();
      await tabs.nth(3).click();
      await tabs.nth(0).click();
    }
    const home = await slowestSoFar();

    await page.goto('/ai-solutions/inbound-call-routing/');
    await observe();
    const route = page.getByRole('region', {
      name: 'Follow a call from first words to the right team',
    });
    for (let round = 0; round < 3; round += 1) {
      await route.getByText('Bereavement', { exact: true }).click();
      await route.getByText('Charged twice', { exact: true }).click();
    }
    const routing = await slowestSoFar();

    test.info().annotations.push({
      type: 'Slowest interaction',
      description: `home ${Math.round(home)} ms, call routing ${Math.round(routing)} ms`,
    });
    console.log('Interaction ms', { home, routing });
    expect(Math.max(home, routing)).toBeLessThan(200);
  });
});
