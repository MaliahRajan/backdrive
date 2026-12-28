import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { slider, solve, turn } from '../../src/labs/logic/linkage';
import { met } from '../../src/labs/goals/des-fourbar';

const out = (file: string) => readFileSync(`lesson-code/linkages/${file}.out`, 'utf8');

describe('linkages lab maths matches the lesson programs', () => {
  it('finds the rocker angle', () => {
    for (let deg = 0; deg <= 360; deg += 45) {
      expect(out('01_fourbar.py')).toContain(`${String(deg).padStart(4)}°   ${solve({ a: 30, b: 100, c: 70, d: 90 }, deg)!.rocker.toFixed(1).padStart(6)}°`);
    }
    expect(out('01_fourbar.py')).toContain(`: ${turn({ a: 30, b: 100, c: 70, d: 90 }).swing.toFixed(1)}° in all`);
  });
  it('agrees about jamming', () => {
    const text = out('02_grashof.py');
    expect(turn({ a: 60, b: 70, c: 60, d: 100 }).stuckAt).toBe(106);
    expect(text).toContain('stuck at 106°');
    for (const bars of [{ a: 30, b: 100, c: 70, d: 90 }, { a: 90, b: 70, c: 80, d: 30 }]) expect(text).toContain(`full turn, worst angle ${turn(bars).worst.toFixed(0)}°`);
    expect(turn({ a: 70, b: 30, c: 80, d: 90 }).stuckAt).toBe(0);
  });
  it('places the slider', () => {
    for (let deg = 0; deg <= 180; deg += 30) expect(out('03_slider.py')).toContain(`${String(deg).padStart(4)}°   ${slider(30, 90, deg).toFixed(1).padStart(6)}`);
  });
  it('has reachable missions that need a run', () => {
    expect(met({ a: 20, b: 100, c: 70, d: 90, ran: true })).toEqual([]);
    expect(met({ a: 45, b: 40, c: 45, d: 40, ran: true })).toEqual([]);
    const range = (lo: number, hi: number) => Array.from({ length: (hi - lo) / 5 + 1 }, (_, i) => lo + 5 * i);
    const found = new Set<string>();
    for (const a of range(20, 80)) for (const b of range(40, 140)) for (const c of range(30, 120)) for (const d of [60, 90, 100]) {
      met({ a, b, c, d, ran: true }).forEach((m) => found.add(m));
      if (found.size === 3) break;
    }
    expect([...found].sort()).toEqual(['jam', 'smooth', 'swing']);
    expect(met({ a: 60, b: 70, c: 60, d: 100, ran: false })).toEqual([]);
    console.log(turn({ a: 20, b: 100, c: 70, d: 90 }), turn({ a: 40, b: 100, c: 60, d: 90 }), turn({ a: 30, b: 100, c: 70, d: 90 }));
  });
});
