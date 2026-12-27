import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { A, B, K, measures, planner, run } from '../../src/labs/logic/mpc';

const printed = (f: string) => readFileSync(`lesson-code/mpc/${f}.out`, 'utf8');
const line = (f: string, start: string) => printed(f).split('\n').find((l) => l.startsWith(start))!;

describe('the MPC lab agrees with the lesson', () => {
  it('uses the model and LQR gain the Python printed', () => {
    expect(A[0][1]).toBeCloseTo(0.01951, 5);
    expect(A[1][1]).toBeCloseTo(0.95123, 5);
    expect(B[0]).toBeCloseTo(0.00984, 5);
    expect(B[1]).toBeCloseTo(0.97541, 5);
    expect(printed('03_loop.py')).toContain(`LQR gain: ${K[0]!.toFixed(3)} per rad, ${K[1]!.toFixed(3)} per rad/s`);
  });
  it('makes the same first plan', () => {
    const { u, iterations } = planner()([-1, 0]);
    expect(printed('02_plan.py')).toContain(u.slice(20).map((v) => `${v < 0 ? '' : '+'}${v.toFixed(3)}`).join(' '));
    expect(printed('02_plan.py')).toContain(`after ${iterations} iterations`);
  });
  it('reproduces the closed-loop numbers', () => {
    const cases = [['clipped LQR', undefined], ['MPC  ', planner()], ['MPC, 2 rad/s', planner({ speed: 2 })]] as const;
    for (const [name, plan] of cases) {
      const m = measures(run({ plan }));
      expect(line('03_loop.py', name)).toContain(`overshoot ${m.overshoot.toFixed(1).padStart(4)}%`);
      expect(line('03_loop.py', name)).toContain(`top speed ${m.topSpeed.toFixed(2)} rad/s  settled ${m.settle!.toFixed(2)} s`);
    }
  });
  it('matches the horizon table', () => {
    for (const N of [3, 8, 25]) for (const terminal of [true, false]) {
      const m = measures(run({ plan: planner({ N, terminal }) }));
      expect(line('04_horizon.py', String(N).padStart(2) + '  ')).toContain(`${m.overshoot.toFixed(1).padStart(4)}% ${m.settle!.toFixed(2)} s`);
    }
  });
  it('stays inside both limits at the lab extremes', () => {
    for (const N of [2, 40]) for (const speed of [1, 4]) {
      const rows = run({ plan: planner({ N, torque: 0.5, speed }), torque: 0.5 });
      expect(measures(rows).topSpeed).toBeLessThan(speed + 1e-3);
    }
  });
});
