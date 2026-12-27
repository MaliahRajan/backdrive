import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dampingRatio, overshoot, simulate } from '../../src/labs/logic/control';

const printed = (f: string) => readFileSync(`lesson-code/proportional/${f}.out`, 'utf8');

describe('the control labs agree with the lesson', () => {
  it('overshoots by the amounts the Python printed', () => {
    for (const kp of [0.5, 2, 8]) {
      const over = Math.round(overshoot(simulate({ kp, target: 0.5, seconds: 4 }), 0.5) * 100);
      expect(printed('02_step.py')).toContain(`Kp ${kp.toFixed(1)}`);
      expect(printed('02_step.py').split('\n').find((l) => l.startsWith(`Kp ${kp.toFixed(1)}`))).toContain(`overshoot ${over}%`);
    }
  });
  it('sags by the amounts the Python printed', () => {
    for (const kp of [2, 10, 50]) {
      const end = simulate({ kp, target: 0, seconds: 8, gravity: true }).at(-1)!.angle;
      expect(printed('03_sag.py')).toContain(`${((-end * 180) / Math.PI).toFixed(1)} deg below level`);
    }
  });
  it('is stable in a fast loop and grows in a slow one', () => {
    const worst = (period: number) => Math.max(...simulate({ kp: 2, target: 0.5, seconds: 3, period }).filter((p) => p.t > 2).map((p) => Math.abs(p.angle - 0.5)));
    expect(worst(0.01)).toBeLessThan(0.1);
    expect(worst(0.1)).toBeGreaterThan(1);
    expect(dampingRatio(2, 0.05)).toBeCloseTo(0.125);
  });
});
