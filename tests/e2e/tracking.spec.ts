import { expect, test, type Page } from '@playwright/test';

type Event = Record<string, unknown> & { bb_name: string };
const events = (page: Page) => page.evaluate(() => ((window as unknown as { dataLayer?: unknown[] }).dataLayer ?? []) as Event[]);
const named = async (page: Page, name: string) => (await events(page)).filter((e) => e.bb_name === name);

test('a lesson records its view, a click, a lab and a quiz answer', async ({ page }) => {
  await page.goto('/lessons/mujoco');
  await expect.poll(async () => (await named(page, 'lesson_view')).length).toBe(1);
  expect((await named(page, 'lesson_view'))[0]).toMatchObject({ page_type: 'lessons', lesson_id: 'mujoco', lesson_level: 'Beginner', module_id: 'simulation' });

  await page.locator('[data-lab][data-ready]').first().click({ position: { x: 5, y: 5 } });
  expect(await named(page, 'lab_start')).toHaveLength(1);

  await page.locator('[data-quiz="mujoco:t1"] .opt[data-right]').click();
  expect((await named(page, 'quiz_answer'))[0]).toMatchObject({ question_id: 'mujoco:t1', correct: 'yes' });
  expect((await named(page, 'ui_click')).at(-1)).toMatchObject({ area: 'quiz', element_type: 'button' });
});

test('a search is recorded once, without an email address typed into it', async ({ page }) => {
  await page.goto('/learn');
  await page.locator('[data-search]').click();
  await page.locator('#search-q').pressSequentially('motor someone@example.com');
  await expect.poll(async () => (await named(page, 'search')).length).toBe(1);
  expect((await named(page, 'search'))[0]).toMatchObject({ search_term: 'motor [email]', results: 0 });
  expect(JSON.stringify(await events(page))).not.toContain('someone@example.com');
});

test('nothing is sent to Google away from the published address', async ({ page }) => {
  const sent: string[] = [];
  page.on('request', (r) => { if (/google|firebase/.test(new URL(r.url()).hostname)) sent.push(r.url()); });
  await page.goto('/lessons/mujoco');
  await page.locator('#toc-btn').click();
  await page.waitForTimeout(500);
  expect(sent).toEqual([]);
});
