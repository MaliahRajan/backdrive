import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { FREE_LESSONS, gate } from '../../src/lib/access';
import { curriculum } from '../../src/data/curriculum';
import { empty, merge } from '../../src/lib/progress';
import { hmac, same } from '../../worker/sign';

describe('what is free', () => {
  it('is the first two lessons of every module', () => {
    expect(FREE_LESSONS).toHaveLength(curriculum.length * 2);
    for (const m of curriculum) expect(FREE_LESSONS).toEqual(expect.arrayContaining(m.lessons.slice(0, 2).map(([slug]) => slug)));
    expect(FREE_LESSONS).not.toContain(curriculum[0]!.lessons[2]![0]);
  });
  it.each(['/', '/lessons/mujoco', '/lessons/mujoco/', '/projects', '/projects/', '/projects/opencv', '/lab', '/sim/walking.onnx'])('opens %s', (p) => {
    expect(gate(p)).toBe('open');
  });
  it.each(['/lessons/walking', '/lessons/walking/', '/lessons/walking/index.html', '//lessons//walking', '/%6Cessons/walking', '/lessons/%77alking', '/LESSONS/walking', '/lessons%2Fwalking', '/projects/microduck', '/lessons/anything-new'])('locks %s', (p) => {
    expect(gate(p)).toBe('pro');
  });
  it.each(['/lessons/%2e%2e%2flessons/walking', '/_astro/..%2flessons/walking', '/%256Cessons/walking', '/lessons%5Cwalking', '/%E0%A4%A'])('refuses %s', (p) => {
    expect(gate(p)).toBe('bad');
  });
});

describe('merging two copies of progress', () => {
  it('keeps what either side has', () => {
    const a = { ...empty(), done: { kicad: '2026-02-01' }, days: ['2026-02-01'], best: { clock: 3 } };
    const b = { ...empty(), done: { kicad: '2026-01-01', walking: '2026-01-02' }, days: ['2026-01-01'], best: { clock: 9 }, badges: ['walk'] };
    const m = merge(a, b);
    expect(m.done).toEqual({ kicad: '2026-01-01', walking: '2026-01-02' });
    expect(m.days).toEqual(['2026-01-01', '2026-02-01']);
    expect(m.best.clock).toBe(9);
    expect(m.badges).toEqual(['walk']);
  });
});

describe('payment signatures', () => {
  it('matches Node HMAC-SHA256', async () => {
    expect(await hmac('secret', 'order_1|pay_1')).toBe(createHmac('sha256', 'secret').update('order_1|pay_1').digest('hex'));
    expect(same('ab', 'ab') && !same('ab', 'ac') && !same('ab', 'abc')).toBe(true);
  });
});

describe('lab code of paid lessons', () => {
  it('is gated, and the rest of the built files are not', () => {
    expect(gate('/_astro/pro/lqr-weights.abc.js')).toBe('pro');
    expect(gate('/_astro/%70ro/lqr-weights.abc.js')).toBe('pro');
    expect(gate('/_astro/p-step.abc.js')).toBe('open');
  });
});
