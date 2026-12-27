import { describe, expect, it } from 'vitest';
import { BEGINNER, levelOf, placed, PRO } from '../../src/data/curriculum';
import { gate } from '../../src/lib/access';
import { badgeKey, labKey, pickQuestions, standing } from '../../src/lib/levels';
import { empty } from '../../src/lib/progress';

describe('levels', () => {
  it('splits the course into 32 Beginner, 114 Expert and 27 Pro lessons', () => {
    const count = (l: string) => placed.filter((p) => levelOf(p.slug) === l).length;
    expect([count('Beginner'), count('Expert'), count('Pro')]).toEqual([32, 114, 27]);
    expect([BEGINNER.size, PRO.size]).toEqual([32, 27]);
  });
});

describe('a level badge', () => {
  const needs = { total: 2, lessons: ['a', 'b'], labs: ['x'] };
  const done = () => ({ ...empty(), done: { a: '2026-01-01', b: '2026-01-02' } });

  it('is coming while lessons are unpublished', () => {
    expect(standing('Beginner', { ...needs, total: 3 }, done()).state).toBe('coming');
  });
  it('needs every lesson and every lab before the test', () => {
    expect(standing('Beginner', needs, done()).state).toBe('locked');
    expect(standing('Beginner', needs, { ...done(), badges: [labKey('x')] }).state).toBe('ready');
  });
  it('stays earned', () => {
    expect(standing('Beginner', { ...needs, total: 3 }, { ...empty(), badges: [badgeKey('Beginner')] }).state).toBe('earned');
  });
  it('has a test that only full-access accounts can open', () => {
    expect(gate('/lessons/level-test/beginner/')).toBe('pro');
  });
});

describe('test questions', () => {
  const ids = Array.from({ length: 24 }, (_, l) => [1, 2, 3].map((n) => `l${l}:c${n}`)).flat();

  it('takes 20 different questions, each from a different lesson when it can', () => {
    const set = pickQuestions(ids);
    expect(new Set(set).size).toBe(20);
    expect(new Set(set.map((id) => id.split(':')[0])).size).toBe(20);
  });
  it('goes round again when there are few lessons', () => {
    expect(pickQuestions(ids.slice(0, 9))).toHaveLength(9);
  });
});
