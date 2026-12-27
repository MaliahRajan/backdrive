import { describe, expect, it } from 'vitest';
import { actuator, board, pick, solved } from '../../src/labs/logic/assemblies';

describe.each(Object.entries({ actuator, board }))('%s', (_, a) => {
  const ids = a.parts.map((p) => p.id);
  it('names each part once and asks only about parts it has', () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of a.challenges) {
      expect(c.answer.length).toBeGreaterThan(0);
      for (const id of c.answer) expect(ids).toContain(id);
    }
    expect(a.challenges.some((c) => c.id === 'fault')).toBe(true);
  });
  it('can finish every challenge by picking in order, and only that counts', () => {
    for (const c of a.challenges) {
      let done: string[] = [];
      for (const id of c.answer) done = pick(c.answer, done, id).done;
      expect(solved(a, c.id, done)).toEqual([c.id]);
      expect(solved(a, c.id, [])).toEqual([]);
    }
  });
  it('fits its time budget', () => {
    expect(a.budget.stages.reduce((s, [, n]) => s + n, 0)).toBeLessThan(a.budget.total);
  });
});

it('starts a sequence again after a wrong pick', () => {
  expect(pick(['a', 'b'], ['a'], 'c')).toEqual({ done: [], ok: false, complete: false });
  expect(pick(['a', 'b'], ['a'], 'b')).toEqual({ done: ['a', 'b'], ok: true, complete: true });
});
