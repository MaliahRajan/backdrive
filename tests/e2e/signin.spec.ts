import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('signed out', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('a Pro lesson asks for sign-in and keeps its text closed', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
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
  });

  test('other lessons stay open', async ({ page }) => {
    await page.goto('/lessons/what-is-a-robot');
    await expect(page.locator('.lead')).toBeVisible();
    await expect(page.locator('#signin')).toHaveCount(0);
    await page.goto('/settings');
    await expect(page.locator('#account')).toHaveText('Sign in with Google');
  });
});

test('a signed-in reader gets the whole lesson, and can sign out', async ({ page }) => {
  await page.goto('/lessons/backdrivability');
  await expect(page.locator('.lead')).toBeVisible();
  await expect(page.locator('#signin')).toBeHidden();
  await expect(page.locator('[data-lab][data-ready]')).toHaveCount(await page.locator('[data-lab]').count());
  await page.goto('/settings');
  await expect(page.locator('#who')).toHaveText('Signed in as Test Reader.');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.locator('#who')).toContainText('Not signed in.');
});
