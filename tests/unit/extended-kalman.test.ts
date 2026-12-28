import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { POSTS, predict, start, update } from '../../src/labs/logic/extended-kalman';
import { encode, met } from '../../src/labs/goals/est-ekf';
import type { Settings } from '../../src/labs/logic/extended-kalman';

describe('extended Kalman filter', () => {
  it('follows the first four steps of 03_filter.py', () => {
    const lines = readFileSync('lesson-code/extended-kalman/03_filter.py.out', 'utf8').trim().split('\n').slice(1, 5);
    let s = start(0);
    for (const line of lines) {
      const [, range, bearing, , x, y, heading] = line.trim().split(/\s+/);
      s = update(predict(s), [Number(range), Number(bearing)], POSTS[0]!);
      // The printed readings are rounded to three places, so allow a few in the last place.
      expect(Math.abs(s.x[0] - Number(x))).toBeLessThan(0.002);
      expect(Math.abs(s.x[1] - Number(y))).toBeLessThan(0.002);
      expect(Math.abs(s.x[2] - Number(heading))).toBeLessThan(0.002);
    }
  });
  it('needs two deliberate runs for each mission', () => {
    const r = (posts: number, wrapping: boolean, error: number): Settings => ({ posts, wrapping, error });
    const pass = (...h: Settings[]) => met({ history: h.map(encode) });
    expect(pass()).toEqual([]);
    for (const one of [r(1, true, 0), r(2, true, 0), r(1, false, 0)]) expect(pass(one)).toEqual([]);
    expect(pass(r(0, true, 0), r(2, true, 0))).toEqual(['help']);
    expect(pass(r(1, true, 0), r(1, false, 0))).toEqual(['wrap']);
    expect(pass(r(1, true, 60), r(2, true, 60))).toEqual(['lost']);
  });
});
