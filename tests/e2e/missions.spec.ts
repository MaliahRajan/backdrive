import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const lessons = readdirSync('src/content/lessons').filter((f) => /<Lab\s+id=/.test(readFileSync(`src/content/lessons/${f}`, 'utf8'))).map((f) => f.replace('.mdx', ''));

for (const slug of lessons) {
  test(`${slug}: missions are shown and none is passed untouched`, async ({ page }) => {
    await page.goto(`/lessons/${slug}`);
    const labs = page.locator('[data-lab]');
    await expect(page.locator('[data-lab][data-ready]')).toHaveCount(await labs.count());
    for (const lab of await labs.all()) {
      await expect(lab.locator('.missions li').first()).toBeVisible();
      // A click that changes nothing still runs the checks.
      await lab.locator('.missions .label').click();
      await expect(lab.locator('.missions li.passed')).toHaveCount(0);
    }
  });
}

test('passing a mission ticks it and it stays after a reload', async ({ page }) => {
  await page.goto('/lessons/dc-motor');
  await page.locator('[data-lab][data-ready]').first().waitFor();
  await page.locator('#dm-duty').fill('0');
  await page.locator('#dm-load').fill('0');
  await expect(page.locator('.missions li.passed')).toHaveCount(0);
  await page.locator('#dm-duty').fill('100');
  await page.locator('#dm-load').fill('30');
  await expect(page.locator('.missions li.passed')).not.toHaveCount(0);
  const passed = await page.locator('.missions li.passed').count();
  await page.reload();
  await expect(page.locator('.missions li.passed')).toHaveCount(passed);
});

const exploded = (page: import('@playwright/test').Page) => page.locator('[data-lab]').filter({ has: page.locator('.ex-parts') });

test('exploded view: tap a part on the picture, then trace by keyboard', async ({ page }) => {
  await page.goto('/lessons/brushless-motor');
  const lab = exploded(page);
  await lab.locator('canvas').scrollIntoViewIfNeeded();
  // The number sits at the part's middle; a ring has a hole there, so use the last part, a solid disc.
  const mark = await lab.locator('[data-m="output"]').boundingBox();
  await page.mouse.click(mark!.x + mark!.width / 2, mark!.y + mark!.height / 2);
  await expect(lab.locator('.status')).toContainText('Output flange');
  await lab.getByRole('button', { name: 'Trace' }).focus();
  await page.keyboard.press('Enter');
  for (const id of ['hall', 'mcu', 'gate', 'switches', 'stator', 'rotor', 'gearbox', 'output']) {
    await lab.locator(`[data-p="${id}"]`).focus();
    await page.keyboard.press('Enter');
  }
  await expect(lab.locator('.missions li.passed')).toHaveCount(1);
});

test('exploded view: a wrong pick starts the rebuild again', async ({ page }) => {
  await page.goto('/lessons/brushless-motor');
  const lab = exploded(page);
  await lab.getByRole('button', { name: 'Rebuild' }).click();
  await lab.locator('[data-p="cover"]').click();
  await lab.locator('[data-p="output"]').click();
  await expect(lab.locator('.ex-task')).toContainText('(0 of 6)');
});

test('exploded view: works from the parts list without 3D', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : (real as Function).call(this, kind, ...rest);
    } as typeof real;
  });
  await page.goto('/lessons/robot-hat');
  const lab = exploded(page);
  await expect(lab.getByText('cannot draw 3D')).toBeVisible();
  await lab.getByRole('button', { name: 'Find' }).click();
  await lab.locator('[data-p="regulator"]').click();
  await expect(lab.locator('.missions li.passed')).toHaveCount(1);
});
