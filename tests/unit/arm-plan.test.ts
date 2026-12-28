import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { firstHit, GOAL_A, GOAL_B, START } from '../../src/labs/logic/arm-plan';
import { met, type PlanState } from '../../src/labs/goals/arm-plan';

const out = readFileSync('lesson-code/arm-motion-planning/01_check.py.out', 'utf8');
const state = (s: Partial<PlanState>): PlanState => ({ goal: 'a', via: false, v1: 90, v2: 0, step: 5, pressed: true, ...s });

describe('arm planning lab', () => {
  it('matches the lesson program', () => {
    const lines = out.split('\n');
    for (const [name, goal] of [['goal A', GOAL_A], ['goal B', GOAL_B]] as const) {
      const at = lines.findIndex((l) => l.startsWith(name));
      [1, 2, 5, 10, 20, 45].forEach((step, i) => {
        const f = firstHit(START, goal, step);
        expect(lines[at + 1 + i]).toBe(`  step ${String(step).padStart(2)} deg: ${f ? `hits at (${f[0].toFixed(0)}, ${f[1].toFixed(0)})` : 'clear'}`);
      });
    }
  });
  it('has reachable missions that need a press', () => {
    expect(met(state({ pressed: false }))).toEqual([]);
    expect(met(state({}))).toEqual([]);
    expect(met(state({ goal: 'b', step: 2 }))).toContain('blocked');
    expect(met(state({ goal: 'b', step: 20 }))).toContain('missed');
    expect(met(state({ via: true, v1: 40, v2: 100, step: 2 }))).toContain('around');
  });
});
