import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

async function wake(page: Page) {
  await page.goto('/lab/duck');
  await page.getByRole('button', { name: 'Wake the duck' }).click();
  await expect(page.locator('#lab')).toHaveAttribute('data-state', 'running', { timeout: 30_000 });
}

test('the duck walks when driven, and a challenge is saved', async ({ page }) => {
  test.setTimeout(120_000); // software 3D is slow when other browsers share the machine
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await wake(page);
  await page.getByRole('button', { name: 'Forward', exact: true }).click();
  await expect(page.locator('[data-badge="walk"]')).toHaveClass(/done/, { timeout: 75_000 });
  await page.reload();
  await expect(page.locator('[data-badge="walk"]')).toHaveClass(/done/);
  expect(errors).toEqual([]);
});

test('a kick knocks it over and it can be stood up', async ({ page }) => {
  await wake(page);
  await page.getByRole('button', { name: 'Kick (12 N)' }).click();
  await expect(page.getByText('It fell over.')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Stand it up' }).click();
  await expect(page.getByText('It fell over.')).toBeHidden();
});

test('the timed drill counts an answer', async ({ page }) => {
  await page.goto('/practice');
  await page.getByRole('button', { name: 'Start the clock' }).click();
  await page.locator('#cl-opts button').first().click();
  await expect(page.locator('#cl-note')).toHaveText(/Right|Not quite/);
});

test('the glossary filters', async ({ page }) => {
  await page.goto('/glossary');
  const all = await page.locator('.terms li:visible').count();
  await page.getByLabel('Filter terms').fill('torque');
  expect(await page.locator('.terms li:visible').count()).toBeLessThan(all);
});

test('typed words become a tool call that moves the duck, and unsafe ones are refused', async ({ page }) => {
  test.setTimeout(120_000);
  await wake(page);
  await page.getByRole('button', { name: 'walk for 60 seconds' }).click();
  await expect(page.locator('#say-result')).toContainText('Refused');
  await page.getByLabel('Command').fill('walk forward for 2 seconds');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.locator('#say-call')).toContainText('"walk"');
  await expect(page.locator('#say-result')).toContainText('Done: moved', { timeout: 75_000 });
});
