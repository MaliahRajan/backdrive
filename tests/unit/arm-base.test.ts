import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { park } from '../../src/labs/logic/arm-base';
import { met, type BaseState } from '../../src/labs/goals/arm-base';

const out = readFileSync('lesson-code/mobile-manipulation/02_park.py.out', 'utf8');
const state = (s: Partial<BaseState>): BaseState => ({ standoff: 0.35, heading: 3, tolerance: 0.05, look: false, run: true, ...s });

describe('mobile manipulation lab', () => {
  it('matches the lesson program', () => {
    for (const [standoff, tolerance, look] of [[0.29, 0.02, false], [0.29, 0.02, true], [0.29, 0.05, true], [0.25, 0.05, true], [0.34, 0.05, true], [0.29, 0.1, true]] as const) {
      const r = park({ standoff, tolerance, heading: 3, look });
      expect(out).toContain(`${standoff.toFixed(2).padStart(6)} m  ${String(Math.round(tolerance * 100)).padStart(3)} cm  ${(look ? 'yes' : 'no').padEnd(5)}  ${String(r.hit).padStart(9)}  ${String(r.reach).padStart(8)}  ${String(r.grasp).padStart(7)}`);
    }
  });
  it('has reachable missions that need a run', () => {
    expect(met(state({ run: false }))).toEqual([]);
    expect(met(state({}))).toEqual([]);
    expect(met(state({ standoff: 0.23, tolerance: 0.02 }))).toContain('table');
    expect(met(state({ standoff: 0.29, tolerance: 0.02 }))).toContain('blind');
    expect(met(state({ standoff: 0.29, look: true }))).toContain('good');
  });
});
