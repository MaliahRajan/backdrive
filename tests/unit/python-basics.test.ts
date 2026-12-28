import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { trace } from '../../src/labs/logic/python-loop';
import { met } from '../../src/labs/goals/py-loop';

const out = (file: string) => readFileSync(`lesson-code/python-basics/${file}.out`, 'utf8');

describe('python-basics lab maths matches the lesson programs', () => {
  it('traces the while loop', () => {
    const rows = out('04_while.py').trim().split('\n').slice(0, -1);
    const run = trace({ start: 100, move: 10, op: '>' });
    expect(run.trips).toBe(rows.length);
    expect(out('04_while.py')).toContain(`gap = ${run.gap} cm`);
    expect(trace({ start: 100, move: 15, op: '>' })).toMatchObject({ trips: 5, gap: 25, runaway: false });
    expect(trace({ start: 100, move: 15, op: '!=' }).runaway).toBe(true);
  });
  it('passes missions only after a finished run', () => {
    expect(met({ start: 100, move: 15, op: '>', finished: false })).toEqual([]);
    expect(met({ start: 100, move: 15, op: '>', finished: true })).toEqual([]);
    expect(met({ start: 100, move: 14, op: '>', finished: true })).toEqual(['exact']);
    expect(met({ start: 100, move: 15, op: '!=', finished: true })).toEqual(['forever']);
    expect(met({ start: 30, move: 15, op: '>', finished: true })).toEqual(['never']);
  });
});
