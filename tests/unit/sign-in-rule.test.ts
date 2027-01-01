import { describe, expect, it } from 'vitest';
import { empty } from '../../src/lib/progress';
import { readUsage, reason } from '../../src/lib/sign-in-rule';

const after = { lessons: 3, minutes: 20 };
const done = (...ids: string[]) => ({ ...empty(), done: Object.fromEntries(ids.map((i) => [i, '2027-01-01'])) });
const used = (minutes: number, opened: string[] = []) => ({ seconds: minutes * 60, opened });

describe('when to ask for a sign-in', () => {
  it('lets a new reader read', () => {
    expect(reason('d', used(19), done('a', 'b'), after)).toBeNull();
  });
  it('asks after three lessons or twenty minutes, whichever comes first', () => {
    expect(reason('d', used(0), done('a', 'b', 'c'), after)).toBe('lessons');
    expect(reason('d', used(20), done(), after)).toBe('minutes');
  });
  it('keeps open what was already started', () => {
    const p = done('a', 'b', 'c');
    p.seen.e = ['part-1'];
    expect(reason('a', used(60), p, after)).toBeNull();
    expect(reason('e', used(60), p, after)).toBeNull();
    expect(reason('d', used(60, ['d']), p, after)).toBeNull();
  });
  it('can be turned off', () => {
    expect(reason('d', used(60), done('a', 'b', 'c'), { lessons: 0, minutes: 0 })).toBeNull();
  });
  it('survives a damaged count', () => {
    expect(readUsage('not json')).toEqual({ seconds: 0, opened: [] });
    expect(readUsage('{"seconds":"x","opened":5}')).toEqual({ seconds: 0, opened: [] });
  });
});
