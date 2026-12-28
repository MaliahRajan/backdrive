import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { best, cost, downhill, GOOD, jacobian, nudge, readings } from '../../src/labs/logic/fitting';
import * as nudged from '../../src/labs/goals/fit-nudge';
import * as line from '../../src/labs/goals/fit-line';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');

describe('fit- lab maths matches the lesson programs', () => {
  it('has the same Jacobian and prediction error', () => {
    const J = jacobian(30, 60);
    expect([J[0][0], J[0][1], J[1][0], J[1][1]].map((v) => +(v / 100).toFixed(4))).toEqual([-0.25, -0.15, 0.1732, 0]);
    for (const d of [1, 5, 20, 45]) expect(out('derivatives-jacobians/03_predict.py')).toContain(`+${String(d).padStart(2)} deg: guess is ${(10 * nudge(30, 60, d, d).miss).toFixed(1).padStart(6)} mm out`);
  });
  it('scores, walks and solves', () => {
    expect(out('least-squares/01_score.py')).toContain(`sum of squares ${cost(1, 3, GOOD).toFixed(4)}`);
    let p = { a: 0.7, c: 2.5 };
    for (let i = 0; i < 8; i++) p = downhill(p.a, p.c, 0.02, GOOD);
    expect(out('least-squares/02_downhill.py')).toContain(`step 8: a = ${p.a.toFixed(3)}  c = ${p.c.toFixed(3)}  cost = ${cost(p.a, p.c, GOOD).toFixed(4)}`);
    const low = best(GOOD), bad = best(readings(true));
    expect(out('least-squares/03_direct.py')).toContain(`a = ${low.a.toFixed(3)}, c = ${low.c.toFixed(3)}`);
    expect(out('least-squares/03_direct.py')).toContain(`a = ${bad.a.toFixed(3)}, c = ${bad.c.toFixed(3)}`);
  });
});

describe('fit- missions', () => {
  const range = (a: number, b: number, s: number) => Array.from({ length: (b - a) / s + 1 }, (_, i) => a + i * s);
  it('nudge: none at the start, all reachable', () => {
    expect(nudged.met({ t1: 30, t2: 60, d1: 0, d2: 0, nudged: true })).toEqual([]);
    const left = new Set(nudged.tasks.map((t) => t.id));
    for (const t1 of range(-90, 180, 15)) for (const t2 of range(-180, 180, 15)) for (const d1 of range(-45, 45, 1)) for (const d2 of range(-45, 45, 3)) {
      if (left.size) for (const id of nudged.met({ t1, t2, d1, d2, nudged: true })) left.delete(id);
    }
    expect([...left]).toEqual([]);
  });
  it('line', () => {
    const start = { a: 0.7, c: 2.5, rate: 0.02, outlier: false, steps: 0, scored: false, rose: false, moved: false, from: cost(0.7, 2.5, GOOD) };
    expect(line.met(start)).toEqual([]);
    for (const rate of [0.02, 0.06, 0.11]) {
      let s = { ...start, rate };
      for (let i = 1; i <= 40; i++) {
        const next = downhill(s.a, s.c, rate, GOOD);
        s = { ...s, ...next, steps: i, rose: cost(next.a, next.c, GOOD) > cost(s.a, s.c, GOOD) };
        if (i === 40 || (rate > 0.1 && i === 4)) expect(line.met(s)).toContain(rate > 0.1 ? 'diverge' : 'walk');
      }
    }
    expect(line.met({ ...start, a: 1, c: 3.21, outlier: true, scored: true, moved: true })).toEqual(['resist']);
    expect(line.met({ ...start, a: 1, c: 3.21, outlier: true, scored: true })).toEqual([]);
    expect(line.met({ ...start, a: 1, c: 3.21, steps: 3, from: 0.01 })).toEqual([]);
  });
});

/** The same start and grid as the entries for tests/unit/goals.test.ts. */
describe('grids', () => {
  const both = [true, false];
  it('fit-nudge', () => {
    const { start, grid } = { start: { t1: 30, t2: 60, d1: 0, d2: 0, nudged: false }, grid: { t1: [30], t2: [0, 60], d1: [0, 7, 45], d2: [0, -12, 45], nudged: both } };
    const met = nudged.met as (s: never) => string[];
    expect(met(start as never)).toEqual([]);
    const all = Object.entries(grid).reduce<object[]>((states, [k, values]) => states.flatMap((s) => (values as unknown[]).map((value) => ({ ...s, [k]: value }))), [{}]);
    expect(new Set(all.flatMap((s) => met(s as never))).size).toBe(nudged.tasks.length);
  });
  it('fit-line', () => {
    const { start, grid } = { start: { a: 0.7, c: 2.5, rate: 0.02, outlier: false, steps: 0, scored: false, rose: false, moved: false, from: 0 }, grid: { a: [0.7, 1], c: [2.5, 3.21], rate: [0.02, 0.11], outlier: both, steps: [0, 3], scored: both, rose: both, moved: both, from: [0, 3.44] } };
    const met = line.met as (s: never) => string[];
    expect(met(start as never)).toEqual([]);
    const all = Object.entries(grid).reduce<object[]>((states, [k, values]) => states.flatMap((s) => (values as unknown[]).map((value) => ({ ...s, [k]: value }))), [{}]);
    expect(new Set(all.flatMap((s) => met(s as never))).size).toBe(line.tasks.length);
  });
});

it('shows each shared file on its page, unchanged', () => {
  expect(readFileSync('src/content/lessons/derivatives-jacobians.mdx', 'utf8')).toContain(readFileSync('lesson-code/derivatives-jacobians/_arm.py', 'utf8').trimEnd());
  expect(readFileSync('src/content/lessons/least-squares.mdx', 'utf8')).toContain(readFileSync('lesson-code/least-squares/_data.py', 'utf8').trimEnd());
});
