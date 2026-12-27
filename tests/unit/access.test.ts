import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FREE_LESSONS, gate } from '../../src/lib/access';
import { empty, merge } from '../../src/lib/progress';
import { hmac, same } from '../../worker/sign';

describe('what is free', () => {
  it('is exactly lessons 1 to 3', () => {
    for (const [i, id] of FREE_LESSONS.entries()) expect(readFileSync(`src/content/lessons/${id}.mdx`, 'utf8')).toContain(`order: ${i + 1}\n`);
  });
  it.each(['/', '/lessons/kicad', '/lessons/kicad/', '/projects', '/projects/', '/projects/robot-hat', '/lab', '/sim/walking.onnx'])('opens %s', (p) => {
    expect(gate(p)).toBe('open');
  });
  it.each(['/lessons/mujoco', '/lessons/mujoco/', '/lessons/mujoco/index.html', '//lessons//mujoco', '/%6Cessons/mujoco', '/lessons/%6Dujoco', '/LESSONS/mujoco', '/lessons%2Fmujoco', '/projects/microduck', '/lessons/anything-new'])('locks %s', (p) => {
    expect(gate(p)).toBe('pro');
  });
  it.each(['/lessons/%2e%2e%2flessons/mujoco', '/_astro/..%2flessons/mujoco', '/%256Cessons/mujoco', '/lessons%5Cmujoco', '/%E0%A4%A'])('refuses %s', (p) => {
    expect(gate(p)).toBe('bad');
  });
});

describe('merging two copies of progress', () => {
  it('keeps what either side has', () => {
    const a = { ...empty(), done: { kicad: '2026-02-01' }, days: ['2026-02-01'], best: { clock: 3 } };
    const b = { ...empty(), done: { kicad: '2026-01-01', mujoco: '2026-01-02' }, days: ['2026-01-01'], best: { clock: 9 }, badges: ['walk'] };
    const m = merge(a, b);
    expect(m.done).toEqual({ kicad: '2026-01-01', mujoco: '2026-01-02' });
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
