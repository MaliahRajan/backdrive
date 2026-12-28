import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bend } from '../../src/labs/logic/beam';
import { met } from '../../src/labs/goals/des-beam';

const out = (file: string) => readFileSync(`lesson-code/loads-materials/${file}.out`, 'utf8');
const course = { width: 20, depth: 5, length: 200, mass: 0.5 };

describe('beam lab maths matches the lesson programs', () => {
  it('bends the course joint', () => {
    for (const material of ['aluminium', 'plaAlong', 'plaAcross'] as const) {
      const r = bend({ material, ...course });
      expect(out('02_beam.py')).toContain(`${r.sag.toFixed(2).padStart(7)} mm`);
      expect(out('02_beam.py')).toContain(`${r.safety.toFixed(1).padStart(6)}`);
      expect(out('02_beam.py')).toContain(`${r.stress.toFixed(1)} MPa`);
    }
    expect(out('03_shape.py')).toContain(bend({ material: 'plaAlong', ...course, width: 5, depth: 20 }).sag.toFixed(2));
  });
  it('has reachable missions, none at the start', () => {
    const start = { material: 'plaAlong' as const, width: 20, depth: 10, length: 200, mass: 0.5 };
    expect(met({ ...start, hung: false })).toEqual([]);
    expect(met({ ...start, hung: true })).toEqual([]);
    expect(met({ ...start, depth: 2, mass: 5, hung: true })).toContain('break');
    expect(met({ ...start, depth: 5, hung: true })).toContain('floppy');
    expect(met({ ...start, width: 5, depth: 22, hung: true })).toContain('stiff');
  });
});
