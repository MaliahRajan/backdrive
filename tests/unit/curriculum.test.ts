import { describe, expect, it } from 'vitest';
import { BEGINNER, curriculum, fields, place, placed } from '../../src/data/curriculum';

describe('curriculum', () => {
  it('has 5 fields, 17 modules and 173 lessons, each named once', () => {
    expect([fields.length, curriculum.length, placed.length]).toEqual([5, 17, 173]);
    expect(new Set(placed.map((p) => p.slug)).size).toBe(placed.length);
  });

  it('never asks for a lesson that comes later or does not exist', () => {
    const bad = placed.flatMap((p) => p.needs.filter((n) => !(place.get(n) && place.get(n)!.order < p.order)).map((n) => `${p.slug} needs ${n}`));
    expect(bad).toEqual([]);
  });

  it('lets a beginner finish every Beginner lesson without leaving the level', () => {
    expect(placed.filter((p) => BEGINNER.has(p.slug)).flatMap((p) => p.needs.filter((n) => !BEGINNER.has(n)).map((n) => `${p.slug} needs ${n}`))).toEqual([]);
  });
});
