import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** A reader who has done three lessons, set up once so that later pages keep what the site writes. */
async function threeDone(page: Page, signedIn = false) {
  await page.goto('/terms');
  await page.evaluate((user) => {
    const done = Object.fromEntries(['what-is-a-robot', 'sense-think-act', 'fault-finding'].map((i) => [i, '2027-01-01']));
    localStorage.setItem('backdrive.progress.v1', JSON.stringify({ done }));
    if (user) localStorage.setItem('barebots.test-user', 'Test Reader');
  }, signedIn);
}

const wall = (page: Page) => page.locator('#signin');

test('a new reader is not asked, even for a Pro lesson', async ({ page }) => {
  await page.goto('/lessons/backdrivability');
  await expect(page.locator('.lead')).toBeVisible();
  await expect(wall(page)).toBeHidden();
});

test('after three lessons a new lesson asks for sign-in', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await threeDone(page);
  await page.goto('/lessons/backdrivability');
  await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeEnabled();
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.lead')).toBeHidden();
  await expect(page.locator('#check')).toBeHidden();
  await expect(page.locator('#done-btn')).toBeHidden();
  await expect(page.locator('#toc-btn')).toBeHidden();
  await expect(page.locator('[data-lab][data-ready]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.goto('/lessons/what-is-a-robot');
  await expect(page.locator('.lead')).toBeVisible();
});

test('time on the site is counted, and then asks', async ({ page }) => {
  await page.clock.install();
  await page.goto('/lessons/mujoco');
  await expect(page.locator('[data-lab][data-ready]')).toHaveCount(await page.locator('[data-lab]').count());
  await page.clock.runFor(11_000);
  const usage = await page.evaluate(() => JSON.parse(localStorage.getItem('barebots.usage')!));
  expect(usage).toEqual({ seconds: 10, opened: ['mujoco'] });
  await page.evaluate(() => localStorage.setItem('barebots.usage', JSON.stringify({ seconds: 1200, opened: ['mujoco'] })));
  await page.reload();
  await expect(wall(page)).toBeHidden();
  await page.goto('/lessons/kicad');
  await expect(wall(page)).toBeVisible();
});

test('a signed-in reader gets every lesson, and can sign out', async ({ page }) => {
  await threeDone(page, true);
  await page.goto('/lessons/backdrivability');
  await expect(page.locator('.lead')).toBeVisible();
  await expect(wall(page)).toBeHidden();
  await expect(page.locator('[data-lab][data-ready]')).toHaveCount(await page.locator('[data-lab]').count());
  await page.goto('/settings');
  await expect(page.locator('#who')).toHaveText('Signed in as Test Reader.');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.locator('#who')).toContainText('Not signed in.');
});
