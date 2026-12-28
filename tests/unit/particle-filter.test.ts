import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { atDoor, likelihood, resample } from '../../src/labs/logic/particle-filter';
import { met } from '../../src/labs/goals/est-particle';

const s = (k: number) => 'S'.repeat(k);

describe('particle filter', () => {
  it('weighs and resamples as 01_weights.py does', () => {
    const lines = readFileSync('lesson-code/particle-filter/01_weights.py.out', 'utf8').trim().split('\n');
    const rows = lines.slice(1, -1).map((l) => l.trim().split(/\s+/));
    const particles = rows.map((r) => Number(r[0]));
    const weights = particles.map((x) => likelihood(x, true));
    const total = weights.reduce((a, b) => a + b, 0);
    rows.forEach((r, i) => {
      expect(atDoor(particles[i]!) ? 'True' : 'False').toBe(r[1]);
      expect((weights[i]! / total).toFixed(3)).toBe(r[2]);
    });
    expect(`after resampling: [${resample(particles, weights, 0.5).join(', ')}]`).toBe(lines.at(-1));
  });
  it('passes each mission only after deliberate presses', () => {
    expect(met({ n: 10, fresh: 0, actions: '' })).toEqual([]);
    expect(met({ n: 100, fresh: 0, actions: 'S' })).toEqual([]);
    expect(met({ n: 100, fresh: 0, actions: s(25) })).toEqual(['find']);
    expect(met({ n: 10, fresh: 0, actions: s(40) })).toEqual([]);
    expect(met({ n: 100, fresh: 0, actions: `${s(20)}K${s(20)}` })).toEqual(['lost']);
    expect(met({ n: 100, fresh: 5, actions: `${s(25)}K${s(40)}` })).toContain('rescue');
    expect(met({ n: 1000, fresh: 5, actions: `${s(25)}K${s(40)}` })).toContain('rescue');
  });
});
