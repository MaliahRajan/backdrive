import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { declare, launch, type Config } from '../../src/labs/logic/ros-launch';
import { met } from '../../src/labs/goals/ros-s-launch';

const start: Config = { name: 'right', written: '0.5', second: 'none', own: false };

describe('the launch model', () => {
  it('follows the rules of the Python program', () => {
    const out = readFileSync('lesson-code/ros2-launch/01_parameters.py.out', 'utf8');
    expect(out).toContain("file sets stop_distance {'stop_distance': 0.5");
    expect(declare('right', '0.5')).toBe(0.5);
    expect(out).toContain("name misspelt           {'stop_distance': 0.3");
    expect(declare('wrong', '0.5')).toBe(0.3);
    expect(out.match(/fails to start/g)).toHaveLength(2);
    expect(declare('right', 'text')).toBeUndefined();
    expect(declare('right', 'whole')).toBeUndefined();
  });
  it('passes no mission at the start and each with the controls', () => {
    expect(met(start)).toEqual([]);
    expect(launch(start)).toHaveLength(2);
    expect(met({ ...start, name: 'wrong' })).toEqual(['silent']);
    expect(met({ ...start, written: 'text' })).toEqual(['dead']);
    expect(met({ ...start, second: 'robot2', own: true })).toEqual(['two']);
    expect(met({ ...start, second: 'same', own: true })).toEqual([]);
    expect(met({ ...start, second: 'robot2' })).toEqual([]);
  });
});
