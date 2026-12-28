import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { met } from '../../src/labs/goals/map-occupancy';
import { MAP } from '../../src/labs/logic/flat';
import { HIT, MISS, count, mark, probability, scan, type Grid } from '../../src/labs/logic/occupancy';

const out = (f: string) => readFileSync(`lesson-code/occupancy-maps/${f}.out`, 'utf8');
const run = (spots: string, shift: number) => {
  const grid: Grid = new Map();
  for (const s of spots) scan(MAP, grid, s, 'BD'.includes(s) ? shift : 0);
  return grid;
};

describe('occupancy maps', () => {
  it('matches the odds program', () => {
    expect(out('01_odds.py')).toContain(`one hit adds +${HIT.toFixed(3)}, one pass adds ${MISS.toFixed(3)}`);
    expect(out('01_odds.py')).toContain(`3: ${probability(3 * MISS).toFixed(2)}`);
  });
  it('matches the mapping program', () => {
    for (const [spots, shift] of [['AAA', 0], ['AAABBBCCCDDD', 0], ['AAABBBCCCDDD', 2]] as const) {
      const { right, wrong } = count(run(spots, shift));
      expect(out('03_map.py')).toContain(`scans ${spots}, error ${shift} squares: right ${right}, wrong ${wrong}`);
    }
    const grid = run('AAABBBCCCDDD', 0);
    const picture = MAP.map((line, r) => [...line].map((_, c) => mark(grid, c, r)).join('')).join('\n');
    expect(out('03_map.py')).toContain(picture);
  });
  it('has reachable missions, none at the start', () => {
    expect(met({ history: [], clamp: true })).toEqual([]);
    expect(met({ history: ['A0'], clamp: true })).toEqual([]);
    expect(met({ history: ['A0', 'B0', 'C0', 'D0'], clamp: true })).toContain('rooms');
    expect(met({ history: ['A0', 'B2', 'C0', 'D2'], clamp: true })).toContain('smear');
    expect(met({ history: ['box', 'A0', 'box', 'A0', 'A0', 'A0', 'A0'], clamp: true })).toContain('gone');
  });
});
