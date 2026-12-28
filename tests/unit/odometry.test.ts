import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { square } from '../../src/labs/logic/odometry';
import { encode, met, type Run } from '../../src/labs/goals/est-odometry';

describe('odometry square', () => {
  it('matches 02_square.py', () => {
    const lines = readFileSync('lesson-code/odometry/02_square.py.out', 'utf8').trim().split('\n').slice(1);
    for (const line of lines) {
      const [width, , fix, , left, , right] = line.trim().split(/\s+/);
      const w = Number(width) / 100, f = Number(fix) / 100;
      expect([square(w, f, 1).miss.toFixed(1), square(w, f, -1).miss.toFixed(1)]).toEqual([left, right]);
    }
  });
  it('needs deliberate runs for each mission', () => {
    const run = (width: number, fix: number, way: 1 | -1, seed = 0): Run => ({ width, fix, way, seed });
    const pass = (...h: Run[]) => met({ history: h.map(encode) });
    expect(pass()).toEqual([]);
    expect(pass(run(16, 0, 1))).toEqual([]);
    expect(pass(run(16, 0, 1), run(16, 0, -1))).toEqual(['twoway']);
    const good = [run(16.25, 0.4, 1), run(16.25, 0.4, -1)];
    expect(pass(...good)).toEqual(['tune']);
    const wet = Array.from({ length: 8 }, (_, i) => run(16.25, 0.4, 1, i + 1));
    expect(pass(...good, wet[0]!)).toEqual(['tune']);
    expect(pass(...good, ...wet)).toContain('slip');
    console.log(wet.map((r) => square(0.1625, 0.004, 1, r.seed).miss.toFixed(1)).join(' '));
  });
});
