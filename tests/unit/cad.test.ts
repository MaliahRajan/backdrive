import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { margins, pinFit } from '../../src/labs/logic/fit';
import { met, type State } from '../../src/labs/goals/des-fit';

const out = (file: string) => readFileSync(`lesson-code/cad/${file}.out`, 'utf8');

describe('CAD lab matches the lesson programs', () => {
  it('places the holes', () => {
    for (const width of [60, 80, 50, 40]) {
      const [a, b] = margins(width, 'typed'), [c, d] = margins(width, 'linked');
      const f = (v: number) => v.toFixed(1).padStart(5);
      expect(out('01_plate.py')).toContain(`${String(width).padStart(5)}   ${f(a)} and ${f(b)}       ${f(c)} and ${f(d)}`);
    }
  });
  it('fits the pin', () => {
    expect([pinFit(8), pinFit(8.2), pinFit(8.4), pinFit(8.5), pinFit(8.6), pinFit(8.7)]).toEqual(['stuck', 'stuck', 'slides', 'slides', 'slides', 'rattles']);
    expect(out('03_fit.py')).toContain('never goes in by hand');
  });
  it('has reachable missions, none at the start', () => {
    const start: State = { width: 60, positions: 'typed', built: false, drawn: 8, printed: false, refused: false };
    expect(met(start)).toEqual([]);
    expect(met({ ...start, built: true })).toEqual([]);
    expect(met({ ...start, printed: true, refused: true })).toEqual([]);
    expect(met({ ...start, width: 50, built: true })).toEqual(['break']);
    expect(met({ ...start, width: 90, positions: 'linked', built: true })).toEqual(['stretch']);
    expect(met({ ...start, drawn: 8.5, printed: true, refused: true })).toEqual(['slide']);
  });
});
