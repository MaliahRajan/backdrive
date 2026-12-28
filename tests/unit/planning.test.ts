import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { reallyHits, reportsHit } from '../../src/labs/logic/collide';
import { grow, joined, MAP, type Square } from '../../src/labs/logic/flat';
import { bestFirst, waitingSearch } from '../../src/labs/logic/grid-search';
import * as astar from '../../src/labs/goals/pln-astar';
import * as bfs from '../../src/labs/goals/pln-bfs';
import * as collide from '../../src/labs/goals/pln-collide';
import * as grown from '../../src/labs/goals/pln-grow';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const range = (a: number, b: number, s: number) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);
const freeSquares = () => grow(15).flatMap((line, row) => [...line].flatMap((m, col) => (m === '.' ? [[col, row] as Square] : [])));

describe('Planning lab maths matches the lesson programs', () => {
  it('holds the same flat', () => {
    for (const lesson of ['configuration-space', 'graph-search', 'a-star']) expect(out(`${lesson}/flat.py`).trim().split('\n')).toEqual(MAP);
  });
  it('grows the obstacles', () => {
    const text = out('configuration-space/01_grow.py');
    expect(text.split('\n').slice(0, 16)).toEqual(grow(15));
    for (const r of [0, 10, 15, 25, 30]) {
      const g = grow(r);
      const n = g.join('').split('.').length - 1;
      const door = [7, 8, 9].filter((row) => g[row]![12] === '.').length;
      expect(text).toContain(`${String(r).padStart(3)} cm  ${String(n).padStart(8)}  ${String(door).padStart(16)}`);
      expect(joined(g)).toBe(door > 0);
    }
  });
  it('searches the same way', () => {
    const start: Square = [3, 9];
    expect(out('graph-search/01_bfs.py')).toContain('explored 106 squares\nroute: 26 steps');
    for (const [goal, text] of [[[8, 9], '  5 steps, 25 seen    13 steps, 92 seen'], [[3, 2], '  9 steps, 46 seen     9 steps, 102 seen'], [[21, 9], ' 26 steps, 106 seen    36 steps, 64 seen'], [[16, 9], ' 15 steps, 74 seen    23 steps, 87 seen']] as [Square, string][]) {
      const [a, b] = [false, true].map((n) => waitingSearch(grow(15), start, goal, n));
      expect(out('graph-search/02_compare.py')).toContain(text);
      expect(text.match(/\d+/g)!.map(Number)).toEqual([a!.route!.length - 1, a!.explored.length, b!.route!.length - 1, b!.explored.length]);
    }
    expect(waitingSearch(bfs.world(true), start, [21, 9], false).explored).toHaveLength(64);
    for (const goal of [[21, 9], [21, 5]] as Square[]) {
      for (const w of [0, 1, 2, 5]) {
        const r = bestFirst(grow(15), start, goal, w);
        expect(out('a-star/02_weight.py')).toContain(`  ${String(w).padStart(6)}  ${String(r.route!.length - 1).padStart(5)}  ${String(r.explored.length).padStart(8)}`);
      }
    }
  });
  it('checks the drive', () => {
    expect([10, 40, 80].map((step) => reportsHit({ y: 45, step, pad: false }))).toEqual([true, false, false]);
    expect([10, 40, 80].map((step) => reportsHit({ y: 90, step, pad: true }))).toEqual([false, true, true]);
    // Padding by half a step never misses a real hit.
    for (const y of range(0, 120, 5)) for (const step of range(5, 80, 5)) if (reallyHits({ y })) expect(reportsHit({ y, step, pad: true })).toBe(true);
  });
});

describe('Planning missions', () => {
  const collect = <S>(states: S[], met: (s: S) => string[]) => new Set(states.flatMap(met));
  it('need an action and can all be passed', () => {
    expect(grown.met({ radius: 15, growth: 0, col: 3, row: 9, tested: false })).toEqual([]);
    const states = range(5, 40, 5).flatMap((radius) => range(0, 40, 5).flatMap((growth) => [[3, 9], [1, 1], [12, 8]].map(([col, row]) => ({ radius, growth, col: col!, row: row!, tested: true }))));
    expect(collect(states, grown.met).size).toBe(grown.tasks.length);
    expect(collide.met({ y: 45, step: 40, pad: false, checked: false })).toEqual([]);
    const drives = range(0, 120, 5).flatMap((y) => range(5, 80, 5).flatMap((step) => [true, false].map((pad) => ({ y, step, pad, checked: true }))));
    expect(collect(drives, collide.met).size).toBe(collide.tasks.length);
    expect(bfs.met({ runs: [] })).toEqual([]);
    expect(collect([{ runs: ['21,9,0,0'] }, { runs: ['16,9,0,0', '16,9,1,0'] }, { runs: ['21,9,0,1'] }], bfs.met).size).toBe(bfs.tasks.length);
    expect(bfs.met({ runs: ['8,9,0,0', '8,9,1,0'] })).not.toContain('worse');
    expect(collide.met({ y: 20, step: 30, pad: true, checked: true })).not.toContain('safe');
    expect(astar.met({ runs: [] })).toEqual([]);
    for (const [col, row] of freeSquares()) expect(astar.met({ runs: [`${col},${row},1`] })).toEqual([]);
    expect(collect([{ runs: ['21,9,0', '21,9,1'] }, { runs: ['21,5,0', '21,5,5'] }, { runs: ['21,9,0', '21,9,1', '21,9,2'] }], astar.met).size).toBe(astar.tasks.length);
  });
});
