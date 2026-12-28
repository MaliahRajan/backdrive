import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { met } from '../../src/labs/goals/mdl-control';
import { LIMIT, replay } from '../../src/labs/logic/mdl-control';

const out = (f: string) => readFileSync(`lesson-code/ros2-control/${f}.out`, 'utf8');

describe('Controllers lab', () => {
  it('follows the rules the lesson programs print', () => {
    expect(out('01_loop.py')).toContain('write  2.10  <- held at the limit');
    expect((LIMIT * Math.PI) / 180).toBeCloseTo(2.1, 1);
    expect(replay(['fwd', 'send200']).angle).toBe(LIMIT);
    expect(out('02_claim.py')).toContain('arm_trajectory_controller: refused');
    expect(replay(['fwd', 'jtc']).on).toEqual({ jsb: false, fwd: true, jtc: false });
    expect(replay(['send40']).angle).toBe(0);
  });
  it('shows the same block as the lesson', () => {
    expect(readFileSync('src/content/lessons/ros2-control.mdx', 'utf8')).toContain(readFileSync('lesson-code/ros2-control/arm_control.xml', 'utf8').trim());
  });
  it('passes each mission only after more than one press', () => {
    expect(met({ log: [] })).toEqual([]);
    for (const a of ['jsb', 'fwd', 'jtc', 'send40', 'send200', 'goal'] as const) expect(met({ log: [a] })).toEqual([]);
    expect(met({ log: ['jsb', 'fwd', 'send40'] })).toEqual(['move']);
    expect(met({ log: ['fwd', 'send40'] })).toEqual(['blind']);
    expect(met({ log: ['fwd', 'jtc'] })).toEqual(['conflict']);
    expect(met({ log: ['jsb', 'fwd', 'send200', 'fwd', 'jtc', 'goal'] })).toEqual(['handover']);
  });
});
