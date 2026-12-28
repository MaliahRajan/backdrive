import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { trials, wilson } from '../../src/labs/logic/pol-eval';
import { met } from '../../src/labs/goals/pol-eval';

const out = readFileSync('lesson-code/policy-evaluation/01_interval.py.out', 'utf8').trim().split('\n').slice(1);

describe('policy evaluation lab maths matches the lesson programs', () => {
  it('gets the same intervals', () => {
    for (const line of out) {
      const [, k, n, low, high] = line.match(/(\d+) \/ (\d+)\s+\d+%\s+(\d+)% to\s+(\d+)%/)!.map(Number);
      const [a, b] = wilson(k!, n!);
      expect(Math.abs(100 * a - low!)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(100 * b - high!)).toBeLessThanOrEqual(0.5);
    }
  });
  it('can reach every mission within forty presses, and none before one', () => {
    expect(met({ pair: 'apart', n: 50, a: null, b: null })).toEqual([]);
    const found = new Set<string>();
    for (const [pair, n] of [['same', 5], ['close', 10], ['close', 200]] as const) {
      for (let run = 1; run <= 40; run++) {
        const [a, b] = trials(pair, n, run);
        met({ pair, n, a, b }).forEach((id) => found.add(id));
      }
    }
    expect([...found].sort()).toEqual(['clear', 'phantom', 'upset']);
    for (let run = 1; run <= 10; run++) {
      const [a, b] = trials('apart', 50, run);
      expect(met({ pair: 'apart', n: 50, a, b })).toEqual([]);
    }
  });
});
