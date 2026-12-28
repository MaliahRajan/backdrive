import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { score, type Thing } from '../../src/labs/logic/see3-pose';
import { met, type Lab } from '../../src/labs/goals/see3-pose';

describe('the pose lab', () => {
  it('estimates as the Python program does', () => {
    const out = readFileSync('lesson-code/object-pose/02_pose_from_cloud.py.out', 'utf8');
    const rows = [...out.matchAll(/^(ell|bar)\s+(\d+)\s+(\d+)%\s+(-?[\d.]+)\s+(-?[\d.]+)\s+([\d.]+)/gm)];
    expect(rows.length).toBe(5);
    for (const [, thing, angle, hidden, axis, fit, gap] of rows) {
      const run = (m: 'axis' | 'fit') => score(thing as Thing, Number(angle), Number(hidden), m).found;
      expect(run('axis').angle).toBeCloseTo(Number(axis), 0);
      expect(run('fit').angle).toBeCloseTo(Number(fit), 0);
      expect(run('fit').gap).toBeCloseTo(Number(gap), 2);
    }
  });
  it('wants a prediction and a run', () => {
    const s: Lab = { thing: 'bar', angle: 150, hidden: 0, method: 'axis', guess: 'half', ran: true };
    expect(met({ ...s, ran: false })).toEqual([]);
    expect(met({ ...s, guess: 'none' })).toEqual([]);
    expect(met(s)).toEqual(['twin']);
    expect(met({ ...s, thing: 'ell', angle: 30, hidden: 30, guess: 'large' })).toEqual(['hidden']);
    expect(met({ ...s, thing: 'ell', hidden: 40, method: 'fit', guess: 'small' })).toEqual(['fit']);
  });
});
