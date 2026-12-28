import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { alphaFor, blend, run } from '../../src/labs/logic/flt-comp';
import { encode, met } from '../../src/labs/goals/flt-comp';

const out = (f: string) => readFileSync(`lesson-code/complementary-filter/${f}.out`, 'utf8').trim().split('\n');

describe('complementary filter lab maths', () => {
  it('blends as 01_blend.py does', () => {
    let angle = 0;
    [0.9, 0.4, 2.1, 1.2, 3.0].forEach((acc, i) => {
      angle = blend(angle, 50, acc, 0.98);
      expect(angle.toFixed(3)).toBe(out('01_blend.py')[i + 1]!.trim().split(/\s+/).at(-1));
    });
  });
  it('gives the errors 02_filter.py prints when there is no shaking', () => {
    for (const line of out('02_filter.py').slice(1)) {
      const [tau, alpha, push, , bias] = line.trim().split(/\s+/);
      expect(alphaFor(Number(tau)).toFixed(4)).toBe(alpha);
      expect(run({ tau: Number(tau), bias: 0, push: true, shake: 0 }).nearPush.toFixed(2)).toBe(push);
      expect(run({ tau: Number(tau), bias: 1, push: false, shake: 0 }).end.toFixed(2)).toBe(bias);
    }
  });
  it('needs deliberate runs for each mission', () => {
    const pass = (...h: [number, number, boolean][]) => met({ history: h.map(([tau, bias, push]) => encode({ tau, bias, push })) });
    expect(pass()).toEqual([]);
    for (const bias of [0, 1]) for (const push of [true, false]) expect(pass([0.5, bias, push])).toEqual([]);
    expect(pass([0.5, 0, true], [8, 0, true])).toContain('push');
    expect(pass([8, 1, false], [8, 0, false])).toContain('drift');
    expect(pass([5, 1, false], [5, 0, false])).toContain('drift');
    expect(pass([0.5, 1, true], [8, 1, true])).not.toContain('push');
    expect(pass([4, 1, true])).not.toContain('both');
    expect(pass([0.5, 1, true], [4, 1, true])).toContain('both');
  });
});
