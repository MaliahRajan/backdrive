import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaults, energy, run, step, type Integrator, type State } from '../../src/labs/logic/pendulum';
import { met } from '../../src/labs/goals/mujoco';

const out = (file: string) => readFileSync(`lesson-code/mujoco/${file}.out`, 'utf8');
/** Lowest and highest energy, as a multiple of the energy at release, over 30 s. */
function span(kind: Integrator, dt: number) {
  const p = { ...defaults, dt };
  let s: State = { q: 1.9, v: 0 };
  const start = energy(s, p);
  let low = 1, high = 1;
  for (let i = 0; i < 30 / dt; i++) {
    s = step(s, p, kind);
    low = Math.min(low, energy(s, p) / start);
    high = Math.max(high, energy(s, p) / start);
  }
  return { low, high };
}

describe('the pendulum lab and the MuJoCo programs', () => {
  it("steps like MuJoCo's Euler on the lesson's pendulum", () => {
    const p = { ...defaults, length: 0.2, mass: 0.5 };
    const end = run({ q: 1.5, v: 0 }, p, 'semi-implicit', 1);
    expect(out('01_pendulum.py')).toContain(`angle ${end.q.toFixed(4)} rad, speed ${end.v.toFixed(4)} rad/s`);
  });
  it('shows what the lesson says it shows', () => {
    expect(span('euler', 0.02).high).toBeGreaterThan(2);
    const semi = span('semi-implicit', 0.05);
    expect(semi.low).toBeGreaterThan(0.9);
    expect(semi.high).toBeLessThan(1.1);
    expect(span('rk4', 0.05).high).toBeLessThan(1.001);
    expect(span('rk4', 0.05).low).toBeGreaterThan(0.99);
  });
  it('passes no mission before anything moves', () => {
    expect(met({ kind: 'euler', dt: 0.02, damping: 0, t: 0, ratio: 1 })).toEqual([]);
  });
});
