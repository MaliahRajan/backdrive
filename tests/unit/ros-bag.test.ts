import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { play, readings, type Setup } from '../../src/labs/logic/ros-bag';
import { met } from '../../src/labs/goals/ros-s-bag';

const start: Setup = { record: 'distance', live: false, stop: 0.3 };

describe('the replay model', () => {
  it('stops when the Python program does', () => {
    const out = readFileSync('lesson-code/ros2-bags/01_replay.py.out', 'utf8');
    expect(out).toContain(`${readings.length} messages`);
    const rows = [...out.matchAll(/stop_distance ([\d.]+): stops at t = ([\d.]+) s/g)];
    expect(rows).toHaveLength(2);
    for (const [, stop, t] of rows) expect(play({ ...start, stop: Number(stop) }).stopAt).toBeCloseTo(Number(t));
  });
  it('passes no mission at the start and each with the controls', () => {
    expect(met(start)).toEqual([]);
    expect(met({ ...start, record: 'cmd' })).toEqual(['deaf']);
    expect(met({ ...start, live: true })).toEqual(['mixed']);
    expect(met({ ...start, stop: 0.4 })).toEqual([]);
    expect(met({ ...start, stop: 0.2 + 5 * 0.05 })).toEqual(['early']);
  });
});
