// Optional compatibility check for locally installed Playwright browser builds.
import { createRequire } from 'node:module';
import { strict as assert } from 'node:assert';
const require = createRequire(import.meta.url);
const core = require(process.env.REVIEW_PW_CORE || 'playwright-core');
const base = 'http://127.0.0.1:4382';
for (const [engine, path] of [
  ['firefox', process.env.REVIEW_FIREFOX],
  ['webkit', process.env.REVIEW_WEBKIT],
]) {
  let b;
  try {
    b = await core[engine].launch({ executablePath: path, timeout: 15000 });
    console.log(engine, b.version(), path);
    const p = await b.newPage({ viewport: { width: 1024, height: 800 }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(base + '/');
    await p.evaluate(() => document.fonts.ready);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 1024);
    await p.getByRole('tab').nth(3).click();
    await p.getByRole('tabpanel').getByText('Policy answer assistant', { exact: true }).click();
    await p.getByText('What if I opened it?').click();
    await p.getByText('This clause only covers unopened items.').waitFor();
    await p.setViewportSize({ width: 390, height: 844 });
    await p.getByRole('main').getByRole('link', { name: 'Request a Demo' }).first().click();
    await p.waitForFunction(
      () => document.querySelector('select')?.value === 'policy-answer-assistant',
    );
    await p.getByLabel('Organisation').fill('Demo Org');
    await p.getByLabel('Work email').fill('demo@example.com');
    await p.getByLabel('Message').fill('Policy lookup');
    await p.getByRole('button', { name: 'Preview request' }).click();
    await p.getByText('Nothing has been sent.').waitFor();
    assert.deepEqual(errors, []);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
    console.log(
      'PASS',
      engine,
      '1024px -> Knowledge Search -> unsupported policy -> 390px demo prefill and local preview',
    );
  } catch (e) {
    process.exitCode = 1;
    console.error(String(e).slice(0, 950));
  } finally {
    await b?.close();
  }
}
