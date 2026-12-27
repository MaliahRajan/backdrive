import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { plan, run, type Run } from '../../src/labs/logic/feedback';

const printed = (f: string) => readFileSync(`lesson-code/feedback/${f}.out`, 'utf8');
const row = (f: string, name: string) => printed(f).split('\n').find((l) => l.startsWith(name))!.trim().split(/\s+/);
const deg = (a: number) => (a * 180) / Math.PI;
const cases: [string, Partial<Run>][] = [
  ['as planned', {}],
  ['heavier', { inertia: 0.7 * 0.2 ** 2 }],
  ['more friction', { friction: 0.1 }],
  ['starts', { start: Math.PI / 18 }],
  ['knocked', { nudge: 0.2 }],
  ['steady tug', { tug: 0.03 }],
];

describe('the feedback lab agrees with the lesson', () => {
  it('plans the same push and brake', () => {
    const { push, brake } = plan();
    expect(printed('01_open.py')).toContain(`push ${(push * 0.0005).toFixed(3)} s, brake ${(brake * 0.0005).toFixed(3)} s`);
  });
  it('ends where the Python ends, open and closed', () => {
    for (const [name, change] of cases) {
      expect(deg(run({ closed: false, ...change }).at(-1)!).toFixed(1)).toBe(row('01_open.py', name).at(-1));
      expect(deg(run({ closed: true, ...change }).at(-1)!).toFixed(1)).toBe(row('02_closed.py', name).at(-1));
    }
    expect(deg(run({ closed: true, offset: Math.PI / 60 }).at(-1)!).toFixed(1)).toBe(row('02_closed.py', 'sensor reads').at(-1));
  });
  it('runs away when the sign is reversed, and stops at the hard stop', () => {
    const trace = run({ closed: true, sign: -1, start: (29 * Math.PI) / 180 });
    expect((30 - deg(trace[1999]!)).toFixed(1)).toBe(row('03_sign.py', '1.0 s').at(-2));
    expect(Math.abs(trace.at(-1)!)).toBeCloseTo(Math.PI);
  });
});
