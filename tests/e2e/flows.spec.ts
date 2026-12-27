import { expect, test } from '@playwright/test';

const lab = async (page: import('@playwright/test').Page, id: string, lesson = id) => {
  await page.goto(`/lessons/${lesson}`);
  const el = page.locator(`[data-lab="${id}"][data-ready]`);
  await el.scrollIntoViewIfNeeded();
  return el;
};

test('a quiz locks, explains and is remembered for practice', async ({ page }) => {
  await page.goto('/lessons/mujoco');
  const quiz = page.locator('[data-quiz="mujoco:t1"]');
  await quiz.locator('.opt:not([data-right])').first().click();
  await expect(quiz.locator('.verdict')).toContainText('Not quite.');
  await expect(quiz.locator('.opt').first()).toBeDisabled();
  await page.goto('/progress');
  const review = await page.evaluate(() => JSON.parse(localStorage.getItem('backdrive.progress.v1')!).review);
  expect(Object.keys(review)).toContain('mujoco:t1');
});

test('marking a lesson done survives a reload and shows on Learn', async ({ page }) => {
  await page.goto('/lessons/kicad');
  await page.getByRole('button', { name: 'Mark lesson as done' }).click();
  await page.reload();
  await expect(page.locator('#done-btn')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/learn');
  await expect(page.locator('#total-text')).toHaveText(/^1 of [0-9]+ done$/);
});

test('practice runs a set of five to a score', async ({ page }) => {
  await page.goto('/practice');
  for (let i = 1; i <= 5; i++) {
    await expect(page.locator('#pr-count')).toHaveText(`Question ${i} of 5`);
    await page.locator('#pr-stage .opt[data-right]').click();
    await page.locator('#pr-next').click();
  }
  await expect(page.locator('#pr-score')).toHaveText('5 of 5 right');
});

test('search finds a lesson by keyboard', async ({ page }) => {
  await page.goto('/learn');
  await page.keyboard.press('ControlOrMeta+k');
  await page.locator('#search-q').fill('policy quantisation');
  await expect(page.locator('#search-list a').first()).toContainText('Running a policy on board');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/lessons\/onnx/);
});

test('theme toggle persists', async ({ page }) => {
  await page.goto('/learn');
  await page.locator('[data-theme-toggle]').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('sections menu opens, jumps and closes', async ({ page }) => {
  await page.goto('/lessons/walking');
  await page.locator('#toc-btn').click();
  await page.locator('#toc a[href="#part-3"]').click();
  await expect(page.locator('#toc')).toBeHidden();
  await expect(page.locator('#part-3 h2')).toBeInViewport();
});

test('phone menu and book question on the home page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('#menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu')).toBeHidden();
  await page.locator('.book-opts [data-right]').click();
  await expect(page.locator('#book-say')).toContainText('Yes');
});

test('lab kicad: thin power trace fails, wide one passes', async ({ page }) => {
  const el = await lab(page, 'kicad');
  await expect(el.locator('#kc-status')).toContainText('too thin');
  await el.locator('#kc-pw').fill('1');
  await expect(el.locator('#kc-status')).toContainText('Short circuit');
  await el.getByRole('button', { name: /Power trace bend point/ }).focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowDown');
  await expect(el.locator('#kc-status')).toContainText('Check passes');
});

test('lab robot-hat: a correct wiring brings everything up', async ({ page }) => {
  const el = await lab(page, 'robot-hat');
  for (const [id, v] of [['power', '5'], ['imu', 'i2c'], ['servo', 'uart'], ['i2s', 'i2s']]) await el.locator(`#hat-${id}`).selectOption(v!);
  await el.locator('#hat-on').click();
  await expect(el.locator('#hat-log .good')).toHaveCount(4);
  await el.locator('#hat-power').selectOption('7');
  await el.locator('#hat-on').click();
  await expect(el.locator('#hat-log')).toContainText('too much');
});

test('lab dynamixel: no motion until torque is on', async ({ page }) => {
  const el = await lab(page, 'dynamixel');
  await el.locator('#dx-send').click();
  await expect(el.locator('#dx-status')).toContainText('torque is off');
  await el.getByRole('button', { name: 'Torque on' }).click();
  await el.locator('#dx-send').click();
  await el.getByRole('button', { name: 'Set position' }).click();
  await el.locator('#dx-send').click();
  await expect(el.locator('#dx-pos')).toHaveText('1024 ticks');
});

test('lab mujoco: Euler gains energy', async ({ page }) => {
  const el = await lab(page, 'mujoco');
  await el.getByRole('button', { name: 'Play' }).click();
  await expect(el.locator('#pm-status')).toContainText('invented', { timeout: 15_000 });
});

test('lab robot-model: the knee limit clamps', async ({ page }) => {
  const el = await lab(page, 'robot-model');
  await el.locator('#lg-knee').fill('140');
  await expect(el.locator('#lg-status')).toContainText('stops the knee at 90');
  await expect(el.locator('#lg-xml')).toContainText('range="-90 90"');
});

test('lab walking: rewarding only speed picks the shuffle', async ({ page }) => {
  const el = await lab(page, 'walking');
  await expect(el.locator('#rw-status')).toContainText('towards walking');
  await el.locator('#rw-zero').click();
  await expect(el.locator('#rw-status')).not.toContainText('towards walking');
});

test('lab onnx: a wide network on a slow chip misses the tick', async ({ page }) => {
  const el = await lab(page, 'onnx');
  await el.locator('#qz-width').fill('1024');
  await el.locator('#qz-speed').fill('5');
  await expect(el.locator('#qz-status')).toContainText('misses');
});

test('lab opencv: threshold finds the ball, keyboard moves it', async ({ page }) => {
  const el = await lab(page, 'opencv');
  await el.locator('#cv-noise').fill('0');
  await el.locator('#cv-th').fill('160');
  await expect(el.locator('#cv-status')).toContainText('Ball found at x 62, y 28');
  await el.locator('canvas').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(el.locator('#cv-status')).toContainText('x 59');
});

test('lab lerobot: imitation reaches the goal, fails off course', async ({ page }) => {
  const el = await lab(page, 'lerobot');
  await el.locator('#im-run').click();
  await expect(el.locator('#im-status')).toContainText('nothing to imitate');
  await el.locator('#im-example').click();
  await el.locator('#im-run').click();
  await expect(el.locator('#im-status')).toContainText('Reached the goal');
});

test('lab microduck: a slow policy is caught at its stage', async ({ page }) => {
  const el = await lab(page, 'microduck');
  await el.getByRole('button', { name: 'Slow policy' }).click();
  for (let i = 0; i < 3; i++) await el.locator('#md-step').click();
  await expect(el.locator('#md-status')).toContainText('longer than the whole 20 ms');
});

test('lab p-step and p-limits: friction removes overshoot, a weak motor drops the arm', async ({ page }) => {
  await page.goto('/lessons/proportional');
  const step = page.locator('[data-lab="p-step"][data-ready]');
  await expect(step.locator('#ps-status')).toContainText('Overshoot 67%');
  await step.getByLabel('Friction').fill('0.8');
  await expect(step.locator('#ps-status')).toContainText('Overshoot 0%');
  const limits = page.locator('[data-lab="p-limits"][data-ready]');
  await limits.getByLabel('Torque limit (N·m)').fill('0.5');
  await expect(limits.locator('#pl-status')).toContainText('cannot make');
});

test('learn is grouped into fields, then modules, then lessons', async ({ page }) => {
  await page.goto('/learn');
  await expect(page.locator('.shelf h2')).toHaveText(['Pick a route', 'Robot foundations', 'Robot engineering', 'Motion and navigation', 'Robot AI', 'Whole robots']);
  await expect(page.locator('.route')).toHaveCount(4);
  await expect(page.locator('a.tile')).toHaveCount(17);
  await page.locator('#motion a.tile').first().click();
  await expect(page).toHaveURL(/modules\/control/);
  await expect(page.locator('a[data-card]')).toHaveCount(10);
  await expect(page.locator('.mtopic')).toHaveText(['Feedback and PID', 'Model-based control']);
  await page.locator('a[data-card="proportional"]').click();
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Motion and navigation');
});

test('lab pid-tuning-bench: a passed mission is kept after a reload', async ({ page }) => {
  const el = await lab(page, 'pid-tuning-bench', 'pid-tuning');
  await expect(el.locator('.m-count')).toHaveText('0 of 3 passed');
  for (const [id, v] of [['kp', '6'], ['ki', '12'], ['kd', '0.3']]) await el.locator(`#ptb-${id}`).fill(v!);
  await expect(el.locator('[data-m="target"]')).toHaveClass(/passed/);
  await page.reload();
  await expect(page.locator('[data-lab="pid-tuning-bench"] [data-m="target"]')).toHaveClass(/passed/);
});

test('lab pid-tuning-swing: finding the steady swing and reading it', async ({ page }) => {
  const el = await lab(page, 'pid-tuning-swing', 'pid-tuning');
  await el.locator('#pts-kp').fill('2.66');
  await expect(el.locator('#pts-status')).toContainText('Steady swinging');
  await el.locator('#pts-tu-v').fill('0.56');
  await el.locator('#pts-tu button').click();
  await el.locator('#pts-gain-v').fill('1.6');
  await el.locator('#pts-gain button').click();
  await expect(el.locator('.m-count')).toHaveText('3 of 3 passed');
});

test('lab pid-tuning-fault: all five faults can be found', async ({ page }) => {
  const el = await lab(page, 'pid-tuning-fault', 'pid-tuning');
  await el.getByRole('button', { name: 'Time the control loop' }).click();
  await expect(el.locator('#ptf-results')).toContainText('ms');
  for (let fault = 0; fault < 5; fault++) {
    const answers = el.locator('#ptf-answers button');
    for (let i = 0; i < 5 && !(await el.locator('#ptf-next').isVisible()); i++) await answers.nth(i).click();
    await expect(el.locator('#ptf-status')).toContainText('Found it');
    if (fault < 4) await el.locator('#ptf-next').click();
  }
  await expect(el.locator('[data-m="all"]')).toHaveClass(/passed/);
});

test('a route leads to the next unfinished lesson', async ({ page }) => {
  await page.goto('/lessons/what-is-a-robot');
  await page.locator('#done-btn').click();
  await page.goto('/learn');
  const go = page.locator('.route').first().locator('[data-next]');
  await expect(go).toHaveAttribute('href', '/lessons/sense-think-act');
});

test('a walk steps forwards and back with buttons and arrow keys', async ({ page }) => {
  await page.goto('/lessons/what-is-a-robot');
  const walk = page.locator('[data-walk][data-ready]').first();
  const step = walk.locator('.walk-frames > li:visible .walk-say');
  await expect(step).toContainText('Step 1 of');
  await walk.getByRole('button', { name: 'Next step' }).click();
  await expect(step).toContainText('Step 2 of');
  await page.keyboard.press('ArrowLeft');
  await expect(step).toContainText('Step 1 of');
});
