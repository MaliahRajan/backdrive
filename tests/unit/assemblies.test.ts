import { describe, expect, it } from 'vitest';
import { place } from '../../src/data/curriculum';
import { actuator, board, pick, solved } from '../../src/labs/logic/assemblies';
import { dog, drone, rover, sixAxis } from '../../src/labs/logic/workbench-robots';

describe.each(Object.entries({ actuator, board, rover, sixAxis, dog, drone }))('%s', (_, a) => {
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
  it('links only to lessons that exist', () => {
    for (const p of a.parts) if (p.lesson) expect(place.has(p.lesson), p.lesson).toBe(true);
  });
  it('hangs shapes only from joints it has', () => {
    const joints = a.joints ?? [];
    const names = joints.map((j) => j.id);
    expect(new Set(names).size).toBe(names.length);
    for (const j of joints) {
      expect(j.min).toBeLessThanOrEqual(0);
      expect(j.max).toBeGreaterThanOrEqual(0);
      if (j.parent) expect(names).toContain(j.parent);
    }
    for (const p of a.parts) for (const s of p.shapes) if (s.joint) expect(names, `${p.id}: ${s.joint}`).toContain(s.joint);
    for (const j of joints) expect(a.parts.some((p) => p.shapes.some((s) => s.joint === j.id)) || joints.some((k) => k.parent === j.id), j.id).toBe(true);
  });
  it('fits its time budget', () => {
    expect(a.budget.stages.reduce((s, [, n]) => s + n, 0)).toBeLessThan(a.budget.total);
  });
});

it('starts a sequence again after a wrong pick', () => {
  expect(pick(['a', 'b'], ['a'], 'c')).toEqual({ done: [], ok: false, complete: false });
  expect(pick(['a', 'b'], ['a'], 'b')).toEqual({ done: ['a', 'b'], ok: true, complete: true });
});
