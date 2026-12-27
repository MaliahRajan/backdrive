import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lqrGain, runGain } from '../../src/labs/logic/lqr';

const printed = (f: string) => readFileSync(`lesson-code/lqr/${f}.out`, 'utf8');
const line = (f: string, start: string) => printed(f).split('\n').find((l) => l.startsWith(start))!;

describe('the LQR lab agrees with the lesson', () => {
  it('finds the gain the Riccati program printed', () => {
    const [k1, k2] = lqrGain();
    expect(printed('02_riccati.py')).toContain(`scipy agrees:    K = [ ${k1.toFixed(4)}, ${k2.toFixed(4)}]`);
  });
  it('matches the gains for three torque weights', () => {
    for (const torque of [0.2, 1, 5]) {
      const [k1, k2] = lqrGain(0.1, 2, torque);
      expect(line('04_weights.py', `accept ${torque.toFixed(1)}`)).toContain(`K = [${k1.toFixed(2).padStart(5)}, ${k2.toFixed(2)}]`);
    }
  });
  it('rests below level under gravity by the printed angle', () => {
    const end = runGain(lqrGain(), { start: 0, seconds: 8, gravity: true }).at(-1)!.error;
    expect(printed('05_limits.py')).toContain(`rests at ${((end * 180) / Math.PI).toFixed(1)} deg`);
  });
  it('overshoots with twice the inertia and fails in a 100 ms loop, as printed', () => {
    const k = lqrGain();
    const heavy = Math.max(...runGain(k, { inertia: 0.04 }).map((p) => p.error));
    expect(line('05_limits.py', 'twice the inertia')).toContain(`${Math.round((100 * heavy) / 0.5)}%`);
    const slow = runGain(k, { period: 0.1, limit: 6 }).filter((p) => p.t > 3);
    expect(line('05_limits.py', 'loop every 100 ms')).toContain(Math.max(...slow.map((p) => Math.abs(p.error))).toFixed(3));
  });
});
