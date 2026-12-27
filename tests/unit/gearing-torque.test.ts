import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lift, output, reflected } from '../../src/labs/logic/gearing-torque';

const read = (name: string) => readFileSync(`lesson-code/gearing-torque/${name}.out`, 'utf8').split('\n');
const ETA = 0.9 ** 3;
const row = (lines: string[], n: number) => lines.find((l) => l.trim().split(/\s+/)[0] === String(n))!.trim().split(/\s+/);

describe('the gearing lab agrees with the lesson', () => {
  it('matches stall torque and free speed', () => {
    const lines = read('02_output.py');
    for (const n of [30, 50, 100, 200, 300]) {
      const { stall, free } = output(n, ETA);
      expect(row(lines, n).slice(1, 3)).toEqual([stall.toFixed(2), free.toFixed(1)]);
    }
  });
  it('matches reflected inertia', () => {
    const lines = read('03_inertia.py');
    for (const n of [50, 100, 200, 300, 400]) expect(row(lines, n)[1]).toBe(reflected(n).toFixed(4));
  });
  it('matches the lift times', () => {
    const lines = read('04_lift.py');
    for (const n of [30, 50, 70, 100, 150, 200, 300, 500]) {
      const { seconds } = lift(n, ETA);
      const want = seconds === null ? 'cannot lift it' : `${seconds.toFixed(3)} s`;
      expect(lines).toContain(`ratio ${String(n).padStart(3)}: ${want}`);
    }
  });
});
