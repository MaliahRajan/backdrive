import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { printPart } from '../../src/labs/logic/print';
import { met, type State } from '../../src/labs/goals/des-print';

const out = (file: string) => readFileSync(`lesson-code/printing-3d/${file}.out`, 'utf8');

describe('printing lab maths matches the lesson programs', () => {
  it('compares walls, infill and top and bottom layers', () => {
    for (const [walls, infill, skin] of [[2, 20, 0.8], [4, 20, 0.8], [2, 50, 0.8], [2, 20, 1.6], [5, 0, 0.8], [2, 10, 2]] as const) {
      const r = printPart({ orientation: 'flat', walls, infill, skin, mass: 3 });
      expect(out('02_walls.py')).toContain(`${r.volume.toFixed(1).padStart(5)} cm³   ${r.safety.toFixed(2).padStart(6)}`);
    }
    const solid = printPart({ orientation: 'upright', walls: 2, skin: 0.8, infill: 100, mass: 3 });
    expect(out('01_orient.py')).toContain(`safety factor ${solid.safety.toFixed(2)}`);
  });
  it('has reachable missions, none at the start', () => {
    const start: State = { orientation: 'flat', walls: 2, skin: 0.8, infill: 20, mass: 1, printed: false, held: '' };
    expect(met(start)).toEqual([]);
    expect(met({ ...start, printed: true })).toEqual([]);
    expect(met({ ...start, mass: 3, skin: 2, infill: 10, printed: true })).toEqual([]);
    expect(met({ ...start, mass: 3, skin: 2, infill: 0, printed: true })).toEqual(['lean']);
    expect(met({ ...start, mass: 3, walls: 5, infill: 0, printed: true })).toEqual([]);
    expect(met({ ...start, mass: 3, orientation: 'upright', printed: true })).toEqual(['break']);
    const s: State = { ...start, mass: 2, walls: 3, printed: true };
    expect(printPart(s).safety).toBeGreaterThanOrEqual(3);
    expect(met({ ...s, orientation: 'upright', held: '3/0.8/20/2' })).toContain('both');
  });
});
