import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WORDS, follow, fromToken, toToken } from '../../src/labs/logic/pol-vla';
import { met } from '../../src/labs/goals/pol-vla';

const out = readFileSync('lesson-code/vla/01_words.py.out', 'utf8');

describe('vla lab maths matches the lesson program', () => {
  it('sends the hand to the same places', () => {
    const rows = out.split('\n').filter((l) => l.includes('hand goes to'));
    expect(rows).toHaveLength(10);
    rows.forEach((row, i) => {
      const r = follow(WORDS[i % 5]!, i < 5 ? 'robot' : 'text', 256);
      expect(r.wanted.toFixed(1)).toBe(row.trim().split(/\s+/).at(-1));
    });
  });
  it('bins like the program', () => {
    const worst = (bins: number) => Math.max(...Array.from({ length: 3001 }, (_, i) => -15 + i / 100).map((x) => Math.abs(fromToken(toToken(x, bins), bins) - x)));
    expect(worst(8).toFixed(2)).toBe('2.50');
    expect(worst(32)).toBeCloseTo(0.625, 2);
  });
  it('passes nothing at the start and every mission somewhere', () => {
    expect(met({ tried: [] })).toEqual([]);
    expect(met({ tried: ['blue|robot|32'] })).toEqual([]);
    expect(met({ tried: ['red|robot|8'] })).toEqual(['coarse']);
    expect(met({ tried: ['green|text|8'] })).toEqual(['coarse']);
    expect(met({ tried: ['scarlet|robot|32', 'lime|robot|32'] })).toEqual(['unseen']);
    expect(met({ tried: ['scarlet|text|32', 'lime|text|256'] })).toEqual(['synonym']);
  });
});
