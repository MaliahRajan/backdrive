import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { shift, type Policy } from '../../src/labs/logic/arm-recover';
import { met, type RecoverState } from '../../src/labs/goals/arm-recover';

const out = readFileSync('lesson-code/failure-recovery/02_shift.py.out', 'utf8');
const state = (s: Partial<RecoverState>): RecoverState => ({ check: 'both', recovery: 'stop', limit: 0, run: true, ...s });
const n = (v: number, w: number) => String(v).padStart(w);

describe('failure recovery lab', () => {
  it('matches the lesson program', () => {
    const rows: [Policy['check'], Policy['recovery'], number][] = [['none', 'stop', 0], ['width', 'stop', 0], ['both', 'stop', 0], ['both', 'same', 2], ['both', 'same', 5], ['both', 'look', 2]];
    for (const [check, recovery, limit] of rows) {
      const c = shift({ check, recovery, limit });
      expect(out).toContain(`${check.padEnd(6)} ${recovery.padEnd(8)} ${n(limit, 5)}  ${n(c.placed, 6)}  ${n(c.help, 4)}  ${n(c.falseDone, 10)}  ${n(c.attempts, 8)}`);
    }
  });
  it('has reachable missions that need a run', () => {
    expect(met(state({ run: false }))).toEqual([]);
    expect(met(state({}))).toEqual([]);
    expect(met(state({ check: 'width', recovery: 'look', limit: 2 }))).toContain('silent');
    expect(met(state({ recovery: 'same', limit: 5 }))).toContain('waste');
    expect(met(state({ recovery: 'look', limit: 2 }))).toContain('good');
  });
});
