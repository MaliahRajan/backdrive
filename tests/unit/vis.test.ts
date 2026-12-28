import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { change, look, type Grey } from '../../src/labs/logic/vis-corners';
import { fov, picture, project } from '../../src/labs/logic/vis-pinhole';
import { distort, miss } from '../../src/labs/logic/vis-calib';
import { costs, search } from '../../src/labs/logic/vis-stereo';
import { met as corners } from '../../src/labs/goals/vis-corners';
import { met as pinhole } from '../../src/labs/goals/vis-pinhole';
import { met as calib } from '../../src/labs/goals/vis-calib';
import { met as stereo } from '../../src/labs/goals/vis-stereo';

const out = (file: string) => readFileSync(`lesson-code/${file}.py.out`, 'utf8');

describe('the vision labs', () => {
  it('scores windows as the corner program does', () => {
    const square: Grey = (x, y) => (x >= 20 && x < 45 && y >= 20 && y < 45 ? 200 : 50);
    for (const [name, x, y] of [['flat', 10, 10], ['edge', 20, 32], ['corner', 20, 20]] as const) {
      const got = [[2, 0], [0, 2], [2, 2]].map(([dx, dy]) => change(square, x, y, dx!, dy!, 4));
      const want = out('edges-features/03_corners').match(new RegExp(`^${name} +(\\d+) +(\\d+) +(\\d+)`, 'm'))!;
      expect(got).toEqual(want.slice(1).map(Number));
    }
    expect(look(15, 15).kind).toBe('flat');
    expect(look(15, 4).kind).toBe('flat');
    expect(look(3, 15).kind).toBe('flat');
  });
  it('projects as the camera program does', () => {
    expect(project(0.2, 2, 500)).toBeCloseTo(370);
    expect(out('camera-model/02_view')).toContain(`${fov(500).toFixed(1)} degrees`);
    expect(picture({ size: 7, z: 0.5, x: 0, f: 500 })!.width).toBeCloseTo(70);
    expect(picture({ size: 7, z: -1, x: -0.2, f: 500 })!.u).toBeCloseTo(420);
    expect(picture({ size: 7, z: 0, x: 0, f: 500 })).toBeNull();
  });
  it('distorts as the calibration program does', () => {
    for (const x of [0.1, 0.3, 0.5, 0.64]) {
      expect(out('calibration/01_distort')).toContain((500 * distort(x, 0, -0.3, 0.08)[0] + 320).toFixed(1));
    }
    expect(miss({ f: 500, k1: -0.25, dots: 'all' })).toBeCloseTo(0);
  });
  it('turns shifts into depths as the stereo program does', () => {
    for (const [z, d] of [...out('stereo-depth/01_depth').matchAll(/([\d.]+) m +([\d.]+) px/g)].map((m) => [Number(m[1]), Number(m[2])])) {
      expect(30 / z!).toBeCloseTo(d!, 0);
    }
    const row = Array.from({ length: 40 }, (_, i) => (i * 37) % 101);
    expect(costs(row.slice(5), row, 20, 2, 8).indexOf(0)).toBe(-1);
    expect(costs(row, row.slice(5), 20, 2, 8).indexOf(0)).toBe(5);
    expect(search(42, 3).best).toBe(12);
  });
  it('passes no mission without the button, nor at the start', () => {
    expect(corners({ x: 15, y: 15, guess: 'flat', tested: false })).toEqual([]);
    expect(corners({ x: 15, y: 15, guess: 'flat', tested: true })).toEqual([]);
    expect(corners({ x: 8, y: 15, guess: 'edge', tested: true })).toEqual(['edge']);
    expect(corners({ x: 8, y: 15, guess: 'corner', tested: true })).toEqual([]);
    expect(corners({ x: 8, y: 8, guess: 'corner', tested: true })).toEqual(['corner']);
    expect(corners({ x: 30, y: 6, guess: 'corner', tested: true })).toEqual(['twin']);
    expect(pinhole({ size: 14, z: 2, x: 0.4, f: 500, taken: false })).toEqual([]);
    expect(pinhole({ size: 14, z: 2, x: 0.4, f: 500, taken: true })).toEqual(['fake']);
    expect(pinhole({ size: 7, z: 2, x: 0.2, f: 1000, taken: true })).toEqual(['lens']);
    expect(pinhole({ size: 7, z: -1, x: -0.2, f: 500, taken: true })).toEqual(['behind']);
    expect(calib({ f: 500, k1: -0.25, dots: 'all', measured: false })).toEqual([]);
    expect(calib({ f: 450, k1: -0.15, dots: 'all', measured: true })).toEqual([]);
    expect(calib({ f: 500, k1: -0.05, dots: 'middle', measured: true })).toEqual(['fooled']);
    expect(calib({ f: 500, k1: -0.45, dots: 'all', measured: true })).toEqual(['caught']);
    expect(stereo({ col: 42, half: 3, answer: 1, guess: 'one', searched: false })).toEqual([]);
    expect(stereo({ col: 42, half: 3, answer: 2.5, guess: 'none', searched: true })).toEqual([]);
    expect(stereo({ col: 42, half: 3, answer: 1, guess: 'one', searched: true })).toEqual(['box']);
    expect(stereo({ col: 25, half: 3, answer: 2.5, guess: 'several', searched: true })).toEqual(['plain']);
    expect(stereo({ col: 70, half: 3, answer: 2.5, guess: 'several', searched: true })).toEqual(['stripes']);
  });
});
