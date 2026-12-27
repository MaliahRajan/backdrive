import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SMALL, WIDE, backward, push } from '../../src/labs/logic/backdrivability';

const printed = (f: string) => readFileSync(`lesson-code/backdrivability/${f}.out`, 'utf8');

describe('the backdrivability lab agrees with the lesson', () => {
  it('needs the push torques the Python printed', () => {
    const [, wide, small] = printed('01_resist.py').split(/^\S.*$/m);
    for (const [a, block] of [[WIDE, wide!], [SMALL, small!]] as const) {
      const cases = [push(a, 0), push(a, 1), push(a, 1, 0, true), push(a, 1, 10)];
      const shown = [...block.matchAll(/(\d+\.\d+) N·m/g)].map((m) => m[1]);
      expect(cases.map((c) => c.total.toFixed(2))).toEqual(shown);
    }
  });
  it('locks the gears at half efficiency', () => {
    expect(backward(0.8)).toBeCloseTo(0.75);
    expect(push({ ...SMALL, eta: 0.5 }, 0).total).toBe(Infinity);
    expect(printed('02_ratio.py')).toContain('cannot be back-driven');
  });
});
