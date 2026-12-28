import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { picked, READINGS, result, type Pick } from '../../src/labs/logic/numpy-pick';
import { met } from '../../src/labs/goals/py-mask';

const out = readFileSync('lesson-code/python-numpy/02_pick.py.out', 'utf8');
const all: Pick = { how: 'all', from: 0, to: 8, reduce: 'mean' };
const kept = (s: Pick) => READINGS.filter((_, i) => picked(s)[i]);

describe('python-numpy lab maths matches the lesson programs', () => {
  it('selects like NumPy', () => {
    expect(out).toContain(`items 1 to 3: [${kept({ ...all, how: 'slice', from: 1, to: 4 }).join(' ')}]`);
    expect(out).toContain(`kept: [${kept({ ...all, how: 'gt0' }).join(' ')}]`);
    expect(result({ ...all, reduce: 'min' })).toBe(0);
    expect(result({ ...all, how: 'gt0', reduce: 'min' })).toBe(26);
  });
  it('passes missions only after a run', () => {
    expect(met({ ...all, reduce: 'min', ran: false })).toEqual([]);
    expect(met({ ...all, ran: true })).toEqual([]);
    expect(met({ ...all, reduce: 'min', ran: true })).toEqual(['bad']);
    expect(met({ ...all, how: 'gt0', reduce: 'min', ran: true })).toEqual(['clean']);
    expect(met({ ...all, how: 'slice', from: 5, ran: true })).toEqual(['recent']);
  });
});
