import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estimate, matches } from '../../src/labs/logic/see3-flow';
import { met, type Lab } from '../../src/labs/goals/see3-flow';

describe('the camera motion lab', () => {
  it('estimates as the Python search does', () => {
    const out = readFileSync('lesson-code/visual-odometry/03_search.py.out', 'utf8');
    const rows = [...out.matchAll(/box (moving|absent), score (all|count)\s*: turn\s+(-?[\d.]+), direction\s+(-?\d+), agree (\d+)/g)];
    expect(rows.length).toBe(4);
    for (const [, box, rule, turn, way, agree] of rows) {
      const { one, two } = matches({ turn: 4, distance: 0.45, direction: 30, size: 1, box: box === 'moving' });
      expect(estimate(one, two, rule as 'all' | 'count')).toEqual({ turn: Number(turn), direction: Number(way), agree: Number(agree) });
    }
  });
  it('tells a step from its reverse by where the points lie', () => {
    for (const direction of [-90, 90]) for (const box of [false, true]) {
      const { one, two } = matches({ turn: 0, distance: 0.45, direction, size: 1, box });
      expect(estimate(one, two, 'count').direction).toBe(direction);
    }
  });
  it('passes each mission only after an action', () => {
    const s: Lab = { turn: 4, distance: 0.45, direction: 30, size: 1, box: true, guess: 'none', rule: 'all', taken: false, estimated: false, kept: null };
    expect(met(s)).toEqual([]);
    expect(met({ ...s, estimated: true })).toEqual(['fooled']);
    expect(met({ ...s, estimated: true, rule: 'count' })).toEqual(['saved']);
    expect(met({ ...s, turn: 5, distance: 0, box: false, guess: 'turn', taken: true })).toEqual(['turn']);
    const kept = { turn: 0, distance: 0.15, direction: 0, size: 1, box: false };
    expect(met({ ...kept, size: 3, distance: 0.45, guess: 'none', rule: 'all', taken: true, estimated: false, kept })).toEqual(['twin']);
    expect(met({ ...kept, size: 2, distance: 0.45, guess: 'none', rule: 'all', taken: true, estimated: false, kept })).toEqual([]);
  });
});
