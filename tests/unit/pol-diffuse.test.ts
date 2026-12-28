import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { demos, result } from '../../src/labs/logic/pol-diffuse';
import { met } from '../../src/labs/goals/pol-diffuse';

const out = readFileSync('lesson-code/diffusion-policies/01_sample.py.out', 'utf8').split('\n');
const row = (from: number, steps: number) => out.slice(from).find((l) => Number(l.trim().split(/\s+/)[0]) === steps)!.trim().split(/\s+/).slice(1, 4).map(Number);

describe('diffusion lab maths matches the lesson program', () => {
  it('counts the same samples', () => {
    const second = out.findIndex((l) => l.startsWith('demonstrations: 2'));
    for (const steps of [1, 2, 4, 10, 50]) {
      const r = result({ left: 5, steps, run: true });
      expect([r.left, r.post, r.right]).toEqual(row(2, steps));
    }
    for (const steps of [1, 10]) {
      const r = result({ left: 2, steps, run: true });
      expect([r.left, r.post, r.right]).toEqual(row(second, steps));
    }
    expect(demos(5)).toHaveLength(10);
  });
  it('passes nothing at the start and every mission somewhere', () => {
    expect(met({ left: 5, steps: 4, run: false })).toEqual([]);
    expect(met({ left: 5, steps: 4, run: true })).toEqual([]);
    expect(met({ left: 5, steps: 1, run: true })).toContain('post');
    expect(met({ left: 5, steps: 10, run: true })).toContain('both');
    expect(met({ left: 2, steps: 1, run: true })).toContain('lost');
  });
});
