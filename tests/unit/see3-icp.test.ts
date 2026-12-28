import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { begin, run, wrong } from '../../src/labs/logic/see3-icp';
import { met } from '../../src/labs/goals/see3-icp';

describe('the point cloud lab', () => {
  it('ends where the Python program ends', () => {
    const out = readFileSync('lesson-code/point-clouds/03_icp2d.py.out', 'utf8');
    const rows = [...out.matchAll(/^(ell|wall)\s+(\d+)\s+(\d+)\s+([\d.]+)\s+(-?[\d.]+)\s+([\d.]+)/gm)];
    expect(rows.length).toBe(5);
    for (const [, shape, start, steps, gap, angle, off] of rows) {
      const end = run(begin(shape as 'ell' | 'wall', Number(start)));
      expect(end.steps).toBe(Number(steps));
      expect(end.gap).toBeCloseTo(Number(gap), 2);
      expect(wrong(end).angle).toBeCloseTo(Number(angle), 0);
      expect(wrong(end).position).toBeCloseTo(Number(off), 1);
    }
  });
  it('passes nothing without a prediction and a run', () => {
    const base = { shape: 'ell' as const, start: 60, guess: 'right' as const, singles: 3, ran: true };
    expect(met({ ...base, start: 0, guess: 'none', singles: 0, ran: false })).toEqual([]);
    expect(met(base)).toEqual(['align']);
    expect(met({ ...base, singles: 2 })).toEqual([]);
    expect(met({ ...base, start: 120, guess: 'gap' })).toEqual(['trap']);
    expect(met({ ...base, shape: 'wall', start: 0, guess: 'hidden' })).toEqual(['slide']);
  });
});
