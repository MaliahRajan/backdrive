import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { met } from '../../src/labs/goals/mdl-urdf';
import { compare, pose, REAL, type Check } from '../../src/labs/logic/mdl-urdf';

const out = readFileSync('lesson-code/robot-model/02_hand.py.out', 'utf8').trim().split('\n');
const wrong = { elbowX: 0.1, axis: -1, shapeX: 0, limit: 6.28 };

describe('Description file lab', () => {
  it('puts the hand where the Python program does', () => {
    for (const [i, [q1, q2]] of [[0, 0], [30, 60], [90, -90]].entries()) {
      const { hand } = pose(REAL, q1!, q2!);
      const [, x, y] = out[i]!.match(/file x=(\S+) y=(\S+)/)!;
      expect(hand.x).toBeCloseTo(Number(x), 4);
      expect(hand.y).toBeCloseTo(Number(y), 4);
    }
  });
  it('shows the same file as the lesson', () => {
    const urdf = readFileSync('lesson-code/robot-model/arm.urdf', 'utf8').trim();
    expect(readFileSync('src/content/lessons/robot-model.mdx', 'utf8')).toContain(urdf);
  });
  it('can pass every mission, and only by pressing Compare', () => {
    const c = (p: Partial<Check>): Check => ({ ...wrong, q1: 30, q2: 40, ...p });
    expect(met({ history: [] })).toEqual([]);
    expect(met({ history: [c({})] })).toEqual([]);
    expect(met({ history: [c({ q2: 130 })] })).toEqual([]);
    expect(met({ history: [c({ q2: 0 })] })).toEqual([]);
    expect(met({ history: [c({ elbowX: 0.2, q2: 0 })] })).toEqual(['fooled']);
    expect(met({ history: [c({ ...REAL, q2: 40 }), c({ ...REAL, q2: -60 })] })).toEqual(['repair']);
    expect(met({ history: [c({ ...REAL })] })).toEqual([]);
    expect(met({ history: [c({ elbowX: 0.2, axis: 1 })] })).toEqual(['unseen']);
    expect(met({ history: [c({ elbowX: 0.2, axis: 1, q2: 135 })] })).toEqual(['limit']);
    expect(compare(c({ ...REAL, q2: 140 })).agree).toBe(true);
  });
});
