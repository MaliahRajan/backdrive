import { describe, expect, it } from 'vitest';
import { addDays, empty, load, parse, streak, update, type Store } from '../../src/lib/progress';
import { dailySet, record } from '../../src/lib/practice';

const memory = (): Store => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};

describe('progress', () => {
  it('survives corrupt and hostile data', () => {
    expect(parse('{nope')).toEqual(empty());
    expect(parse('[1,2]')).toEqual(empty());
    expect(parse('{"done":5,"days":[1,"2026-01-01"]}')).toEqual({ ...empty(), days: ['2026-01-01'] });
  });
  it('saves and reloads', () => {
    const s = memory();
    update((p) => (p.done.mujoco = '2026-12-27'), s);
    expect(load(s).done.mujoco).toBe('2026-12-27');
  });
  it('counts a streak across a month boundary', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(streak(['2026-11-30', '2026-12-01'], '2026-12-01')).toBe(2);
    expect(streak(['2026-11-30'], '2026-12-02')).toBe(0);
  });
});

describe('practice', () => {
  const ids = ['a:1', 'a:2', 'b:1'];
  it('brings a missed question back after 1, 3, then 7 days', () => {
    const p = empty();
    record(p, 'a:1', false, '2026-01-01');
    expect(p.review['a:1']!.due).toBe('2026-01-02');
    record(p, 'a:1', true, '2026-01-02');
    expect(p.review['a:1']!.due).toBe('2026-01-05');
    record(p, 'a:1', true, '2026-01-05');
    expect(p.review['a:1']!.due).toBe('2026-01-12');
    record(p, 'a:1', true, '2026-01-12');
    expect(p.review['a:1']).toBeUndefined();
  });
  it('puts due reviews first, then finished lessons', () => {
    const p = empty();
    p.done.b = '2026-01-01';
    record(p, 'a:2', false, '2026-01-01');
    expect(dailySet(ids, p, '2026-01-02')).toEqual(['a:2', 'b:1', 'a:1']);
    expect(dailySet(ids, p, '2026-01-01')).toEqual(['b:1', 'a:1']);
  });
});
