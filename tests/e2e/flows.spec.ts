import AxeBuilder from '@axe-core/playwright';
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

test('lab robot-model: comparing the file with the real arm reports the gap', async ({ page }) => {
  const el = await lab(page, 'mdl-urdf', 'robot-model');
  await el.locator('#mdlu-go').click();
  await expect(el.locator('#mdlu-status')).toContainText(/mm from the real one|hands agree/);
});

test('lab walking: paying forward movement only picks the shuffle', async ({ page }) => {
  const el = await lab(page, 'rl-reward', 'walking');
  await el.locator('#rlr-progress [data-v="forward"]').click();
  await el.locator('#rlr-weight [data-v="5"]').click();
  await el.locator('#rlr-go').click();
  await expect(el.locator('#rlr-status')).toContainText('shuffle');
});

test('lab s2r-deploy: a swapped input sends the joint out of control', async ({ page }) => {
  const el = await lab(page, 's2r-deploy', 'onnx');
  await el.locator('#s2rd-scale [data-v="on"]').click();
  await el.locator('#s2rd-go').click();
  await expect(el.locator('#s2rd-status')).toContainText('Out of control');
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
  await expect(page.locator('.shelf h2')).toHaveText(['Robot foundations', 'Robot engineering', 'Motion and navigation', 'Robot AI', 'Whole robots']);
  await expect(page.locator('a.tile')).toHaveCount(17);
  await page.locator('#motion a.tile').first().click();
  await expect(page).toHaveURL(/modules\/control/);
  await expect(page.locator('a[data-card]')).toHaveCount(11);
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

test.describe('drawings on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  const width = (svg: import('@playwright/test').Locator) => svg.evaluate((el) => el.getBoundingClientRect().width);

  test('a figure keeps a readable width, scrolls, and can be seen whole', async ({ page }) => {
    await page.goto('/lessons/bench-tools');
    const fig = page.locator('figure.fig:not(.walk)').first();
    const box = fig.locator('.draw');
    await expect(box).toHaveClass(/\bwide\b/);
    await expect(box).toHaveAttribute('tabindex', '0');
    expect(await width(box.locator('svg'))).toBeGreaterThan(550);
    await fig.getByRole('button', { name: 'Whole picture' }).click();
    await expect(box).not.toHaveClass(/\bwide\b/);
    expect(await width(box.locator('svg'))).toBeLessThan(390);
    await fig.getByRole('button', { name: 'Readable size' }).click();
    await expect(box).toHaveClass(/\bwide\b/);
  });

  test('the next step of a walk stays where the reader swiped to', async ({ page }) => {
    await page.goto('/lessons/bench-tools');
    const walk = page.locator('[data-walk][data-ready]').first();
    const box = walk.locator('.walk-frames > li:visible .draw');
    await box.evaluate((el) => { el.scrollLeft = 150; });
    await expect(box).toHaveClass(/more-left/);
    await walk.getByRole('button', { name: 'Next step' }).click();
    await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBe(150);
  });

  test('a lab drawing stays readable after the lab redraws it', async ({ page }) => {
    const el = await lab(page, 'est-particle', 'particle-filter');
    const svg = el.locator('.draw svg').first();
    await expect.poll(() => width(svg)).toBeGreaterThan(400);
    await el.getByRole('button', { name: 'Drive and look', exact: true }).click();
    await expect.poll(() => width(el.locator('.draw svg').first())).toBeGreaterThan(400);
  });

  test('a tap on the picture lab still picks a pixel', async ({ page }) => {
    const el = await lab(page, 'img-grid', 'images');
    await el.locator('#ig-view svg').click({ position: { x: 100, y: 60 } });
    await expect(el.locator('#ig-status')).not.toContainText('Row 0, column 0:');
  });

  for (const slug of ['bench-tools', 'particle-filter', 'a-star']) {
    for (const theme of ['light', 'dark']) {
      test(`axe on a phone: ${slug} (${theme})`, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem('backdrive.theme', t), theme);
        await page.goto(`/lessons/${slug}`);
        await page.locator('[data-lab][data-ready]').first().waitFor();
        await expect(page.locator('.draw.wide').first()).toBeAttached();
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
      });
    }
  }
});

test('drawings on a wide screen are left as they were', async ({ page }) => {
  await page.goto('/lessons/bench-tools');
  await page.locator('[data-lab][data-ready]').first().waitFor();
  await expect(page.locator('.draw.wide')).toHaveCount(0);
  await expect(page.locator('.wide-toggle')).toHaveCount(0);
});

// Each virtual-Uno lab: the chip boots, a mission can be passed with the page's own controls, and a phone holds it.
const uno: [string, string, (p: import('@playwright/test').Page) => Promise<void>][] = [
  ['firmware', 'uno-blink', async (p) => {
    await p.locator('#uno-blink-program button[data-v="stuck"]').click();
    await p.locator('#ub-plug').click();
  }],
  ['gpio-pwm', 'uno-pins', async (p) => { await p.locator('#uno-pins-run').click(); }],
  ['interrupts-timers', 'uno-torn', async (p) => {
    await p.locator('#uno-torn-program button[data-v="slow"]').click();
    await p.locator('#ut-rate').fill('5000');
    await p.locator('#uno-torn-run').click();
  }],
  ['analogue-signals', 'uno-adc', async (p) => { await p.locator('#ua-volts').fill('2.5'); }],
  ['serial-buses', 'uno-bus', async (p) => {
    await p.locator('#uno-bus-program button[data-v="temp"]').click();
    await p.locator('#uno-bus-run').click();
  }],
  ['encoders', 'uno-enc', async (p) => {
    await p.locator('#ue-speed').focus();
    await p.locator('#ue-speed').fill('1500');
    await p.locator('#ue-turn').press('Enter');
  }],
  ['steppers-servos', 'uno-servo', async (p) => { await p.locator('#uv-knob').fill('49'); }],
  ['realtime-loops', 'uno-loop', async (p) => { await p.locator('#ul-print button[data-v="long"]').click(); }],
];
for (const [slug, lab, act] of uno) {
  test(`${slug}: the virtual Uno runs and a mission can be passed`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/lessons/${slug}`);
    const box = page.locator(`[data-lab="${lab}"][data-ready]`);
    await box.scrollIntoViewIfNeeded();
    await act(page);
    await expect(box.locator('.missions li.passed')).not.toHaveCount(0, { timeout: 30_000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).include(`[data-lab="${lab}"]`).analyze();
    expect(axe.violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}

// The Workbench: one action on each page, on a phone.
const bench: [string, string, (p: import('@playwright/test').Page) => Promise<void>, string, RegExp][] = [
  ...(['rover:estop', 'arm:j2', 'dog:imu', 'drone:ranger'].map((s): (typeof bench)[number] => {
    const [id, answer] = s.split(':') as [string, string];
    return [id, `wb-${id}`, async (p) => { await p.getByRole('button', { name: 'Find', exact: true }).click(); await p.locator(`.ex-parts [data-p="${answer}"]`).click(); }, '.status', /Correct/];
  })),
  ['reach', 'wb-reach', async (p) => { await p.locator('#wbr-x').fill('50'); }, '#wbr-status', /Out of reach/],
  ['paths', 'wb-paths', async (p) => { await p.locator('#wbp-go').click(); }, '#wbp-status', /A\* found a route/],
  ['mapping', 'wb-mapping', async (p) => { await p.locator('#wbm-auto').click(); await p.waitForTimeout(1500); await p.locator('#wbm-auto').click(); }, '#wbm-status', /% of the room mapped/],
  ['gripping', 'wb-grip', async (p) => { await p.locator('#wbg-go').click(); }, '#wbg-status', /Held/],
];
for (const [id, lab, act, where, says] of bench) {
  test(`workbench ${id}: responds on a phone`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/workbench/${id}`);
    const box = page.locator(`[data-lab="${lab}"][data-ready]`);
    await box.waitFor();
    await act(page);
    await expect(box.locator(where)).toContainText(says);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('workbench: painting a wall changes the map, by keyboard too', async ({ page }) => {
  await page.goto('/workbench/paths');
  const map = page.locator('[data-lab="wb-paths"][data-ready] svg');
  const walls = map.locator('rect.fill-ink');
  const before = await walls.count();
  await map.focus();
  await map.press('ArrowUp');
  await map.press('Enter');
  await expect(walls).not.toHaveCount(before);
});

test('workbench: a robot moves, comes apart and goes back', async ({ page }) => {
  await page.goto('/workbench/arm');
  const lab = page.locator('[data-lab="wb-arm"][data-ready]');
  const canvas = lab.locator('canvas');
  await canvas.waitFor();
  const before = await canvas.screenshot();
  await lab.locator('#ex-j-j2').fill('50');
  expect((await canvas.screenshot()).equals(before)).toBe(false);
  await lab.getByRole('button', { name: 'Exploded view' }).click();
  await expect(lab.locator('#ex-apart')).toHaveValue('60');
  await lab.getByRole('button', { name: 'Move by itself' }).click();
  await expect.poll(() => lab.locator('#ex-j-j4').inputValue()).not.toBe('0');
  await lab.getByRole('button', { name: 'Reset' }).click();
  await expect(lab.locator('#ex-apart')).toHaveValue('0');
  await expect(lab.locator('#ex-j-j2')).toHaveValue('0');
  await page.getByRole('navigation', { name: 'Robots' }).getByRole('link', { name: 'Robot dog' }).click();
  await expect(page).toHaveURL(/workbench\/dog/);
});

test('workbench presets set the reach target', async ({ page }) => {
  await page.goto('/workbench/reach');
  const lab = page.locator('[data-lab="wb-reach"][data-ready]');
  await lab.getByRole('button', { name: 'Out of reach' }).click();
  await expect(lab.locator('#wbr-status')).toContainText('Out of reach');
  await lab.getByRole('button', { name: 'High shelf' }).click();
  await expect(lab.locator('#wbr-status')).toContainText('Reached');
});
