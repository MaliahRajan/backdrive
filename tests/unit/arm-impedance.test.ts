import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { touch, type Touch } from '../../src/labs/logic/arm-impedance';
import { met, tasks, type ImpedanceState } from '../../src/labs/goals/arm-impedance';

const out = readFileSync('lesson-code/force-impedance/02_touch.py.out', 'utf8');
const base: Touch = { stiffness: 1000, ratio: 0.7, depth: 10, speed: 5, rise: 0, delay: 0 };

describe('impedance lab', () => {
  it('matches the lesson program', () => {
    for (const [stiffness, ratio, delay] of [[400, 1, 0], [4000, 1, 0], [400, 0.1, 0], [400, 1, 10], [2000, 0.2, 10], [4000, 1, 10]] as const) {
      const r = touch({ ...base, stiffness, ratio, delay });
      const label = `${String(stiffness).padStart(6)} ${(ratio === 1 ? '1.0' : String(ratio)).padStart(7)} ${String(delay).padStart(4)} ms ${r.peak.toFixed(1).padStart(6)} N ${r.final.toFixed(1).padStart(6)} N  ${r.shaking ? 'yes' : 'no'}`;
      expect(out).toContain(label);
    }
  });
  it('has reachable missions that need a run', () => {
    const state = (s: Partial<Touch>, previous: Touch | null = null): ImpedanceState => ({ ...base, ...s, run: true, previous });
    expect(met({ ...base, run: false, previous: null })).toEqual([]);
    expect(met(state({}))).toEqual([]);
    const soft = { ...base, stiffness: 400, depth: 15 };
    expect(met(state({ ...soft, rise: 5 }, { ...soft, rise: -5 }))).toContain('gentle');
    expect(met(state({ stiffness: 400, speed: 20 }))).toContain('bump');
    expect(met(state({ stiffness: 3000, delay: 10 }))).toContain('shake');
    expect(tasks).toHaveLength(3);
  });
});
