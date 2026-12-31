import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Every lab that draws a moving picture, found from the lessons that use it.
const moving = new Set(readdirSync('src/labs/ui').filter((f) => /import \{[^}]*\bscene\b[^}]*\} from '\.\.\/scene'/.test(readFileSync(`src/labs/ui/${f}`, 'utf8'))).map((f) => f.replace('.ts', '')));
const labs = new Map<string, string>();
for (const f of readdirSync('src/content/lessons')) {
  for (const [, id] of readFileSync(`src/content/lessons/${f}`, 'utf8').matchAll(/<Lab\s+id="([^"]+)"/g)) {
    if (moving.has(id!)) labs.set(id!, f.replace('.mdx', ''));
  }
}

for (const [id, slug] of labs) {
  test(`${id}: the picture is still until asked, and follows the time slider`, async ({ page }) => {
    await page.goto(`/lessons/${slug}`);
    const lab = page.locator(`[data-lab="${id}"][data-ready]`);
    const view = lab.locator('.scene-view').first(), time = lab.locator('.scene-bar input').first();
    await expect(view.locator('svg')).toBeVisible();
    // Some labs have nothing to play until they are run.
    if (!(await time.isVisible())) await lab.locator('button[id$="-go"]').click();
    // Reduced motion is set for all tests: nothing moves by itself.
    const still = await view.innerHTML();
    await page.waitForTimeout(400);
    expect(await view.innerHTML()).toBe(still);
    const passed = await lab.locator('.missions li.passed').count();
    await time.fill('0');
    const start = await view.innerHTML();
    let changed = start !== still;
    for (const v of ['150', '400', '700']) {
      await time.fill(v);
      changed ||= (await view.innerHTML()) !== start;
    }
    expect(changed).toBe(true);
    await expect(lab.locator('.missions li.passed')).toHaveCount(passed);
  });
}

test.describe('with motion allowed', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  test('changing a setting replays the picture', async ({ page }) => {
    await page.goto('/lessons/proportional');
    const lab = page.locator('[data-lab="p-step"][data-ready]');
    await expect(lab.locator('.scene-bar output')).toHaveText('0.0 s');
    await lab.locator('#ps-kp').fill('8');
    await expect(lab.locator('.scene-bar output')).toHaveText('2.0 s');
  });
});
