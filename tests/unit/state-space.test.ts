import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { balance, eigenvalues, isStable, UPRIGHT } from '../../src/labs/logic/state-space';

const printed = (f: string) => readFileSync(`lesson-code/state-space/${f}.out`, 'utf8');

describe('the state-space lab agrees with the lesson', () => {
  it('has the open-loop eigenvalues the Python printed', () => {
    const [a, b] = eigenvalues(0, 0);
    expect(printed('02_eigen.py')).toContain(`upright  eigenvalues: ${a.re.toFixed(2)}, +${b.re.toFixed(2)}`);
  });
  it('places the poles and draws the peak torque the Python printed', () => {
    for (const pole of [5, 10, 20]) {
      const k1 = pole * pole * UPRIGHT.inertia + UPRIGHT.hold;
      const k2 = 2 * pole * UPRIGHT.inertia - UPRIGHT.friction;
      for (const v of eigenvalues(k1, k2)) expect(v.re).toBeCloseTo(-pole, 4);
      const line = printed('03_feedback.py').split('\n').find((l) => l.startsWith(`poles (-${pole},`))!;
      expect(line).toContain(`K = [${k1.toFixed(3)}, ${k2.toFixed(3)}]`);
      expect(line).toContain(`peak torque ${balance(k1, k2, 10).peak.toFixed(2)}`);
    }
  });
  it('balances from 30 degrees and falls from 45 with a 0.6 N·m motor', () => {
    const k = [100 * UPRIGHT.inertia + UPRIGHT.hold, 20 * UPRIGHT.inertia - UPRIGHT.friction] as const;
    expect(balance(...k, 30, 0.6).fell).toBe(false);
    expect(balance(...k, 45, 0.6).fell).toBe(true);
  });
  it('needs more than the holding torque per radian', () => {
    expect(isStable(eigenvalues(0.9, 0.35))).toBe(false);
    expect(isStable(eigenvalues(1.1, 0.35))).toBe(true);
  });
});
