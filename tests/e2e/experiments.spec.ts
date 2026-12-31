import { expect, test } from '@playwright/test';

const open = async (page: import('@playwright/test').Page, id: string) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`/lab/${id}`);
  return { lab: page.locator(`[data-lab="lab-${id}"][data-ready]`), errors };
};

test('rover: drives by keyboard and by its rules', async ({ page }) => {
  const { lab, errors } = await open(page, 'rover');
  await lab.locator('canvas').focus();
  await page.keyboard.down('w');
  await page.waitForTimeout(600);
  await page.keyboard.up('w');
  // The reading ahead can stay the same while driving along a wall, so watch the rover on its own map.
  const where = () => lab.locator('#lr-map circle').evaluate((c) => `${c.getAttribute('cx')} ${c.getAttribute('cy')}`);
  const before = await where();
  await lab.getByRole('button', { name: 'Let my rules drive' }).click();
  await expect.poll(where).not.toBe(before);
  await expect(lab.locator('.missions li.passed')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('arm: picks up the red block and puts it on the pad', async ({ page }) => {
  const { lab, errors } = await open(page, 'arm');
  const set = (id: string, v: string) => lab.locator(`#la-${id}`).fill(v);
  const grip = () => lab.locator('#la-grip').click();
  await set('x', '3'); await set('z', '-0.4'); await set('h', '0.1');
  await grip();
  await expect(lab.locator('#la-status')).toContainText('red');
  await set('h', '1.6');
  await set('x', '2.2'); await set('z', '1.8'); await set('h', '0.1');
  await grip();
  await expect(lab.locator('.missions li.passed')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('balancer: falls with no controller and stands with one', async ({ page }) => {
  const { lab, errors } = await open(page, 'balance');
  await lab.getByRole('button', { name: 'Stand it up' }).click();
  await expect(lab.locator('#lb-status')).toContainText('It fell');
  for (const [id, v] of [['kp', '35'], ['kd', '6'], ['kx', '2'], ['kv', '4']]) await lab.locator(`#lb-${id}`).fill(v!);
  await lab.getByRole('button', { name: 'Stand it up' }).click();
  await expect(lab.locator('.missions li.passed')).toHaveCount(1, { timeout: 30_000 });
  expect(errors).toEqual([]);
});

test('drone: the I term lets it hover', async ({ page }) => {
  const { lab, errors } = await open(page, 'drone');
  for (const [id, v] of [['kp', '6'], ['kd', '4'], ['ki', '3']]) await lab.locator(`#ld-${id}`).fill(v!);
  await expect(lab.locator('.missions li.passed')).toHaveCount(1, { timeout: 60_000 });
  expect(errors).toEqual([]);
});
