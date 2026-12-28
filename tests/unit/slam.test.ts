import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { met } from '../../src/labs/goals/map-slam';
import { FALSE_CLOSURE, TRUE_CLOSURES, TRUTH, deadReckon, endError, mapError, optimise, plausible } from '../../src/labs/logic/slam';

const out = (f: string) => readFileSync(`lesson-code/slam/${f}.out`, 'utf8');
const D = 'DDDDDD';

describe('slam', () => {
  it('drifts like the program', () => {
    for (const k of [5, 10, 15, 20, 26]) expect(out('01_drift.py')).toContain(`${String(k).padStart(5)}  ${endError(deadReckon(k)).toFixed(1).padStart(7)} cm`);
    expect(out('01_drift.py')).toContain(`${mapError(TRUTH).toFixed(1).padStart(5)} cm from`);
  });
  it('optimises like the program', () => {
    for (const poses of [deadReckon(), optimise(TRUE_CLOSURES.slice(1)), optimise(TRUE_CLOSURES)]) expect(out('03_close.py')).toContain(`${endError(poses).toFixed(1).padStart(8)} cm  ${mapError(poses).toFixed(1).padStart(7)} cm`);
    for (const w of [1, 10, 100]) expect(out('04_false.py')).toContain(`weight ${String(w).padStart(3)}: map error ${mapError(optimise([...TRUE_CLOSURES, FALSE_CLOSURE], w)).toFixed(1).padStart(5)} cm`);
    expect([...TRUE_CLOSURES, FALSE_CLOSURE].map((c) => plausible(c))).toEqual([true, true, false]);
  });
  it('has reachable missions, none at the start', () => {
    expect(met({ history: '', gate: false })).toEqual([]);
    expect(met({ history: D + 'TO', gate: false })).toContain('close');
    expect(met({ history: D + 'FO', gate: false })).toContain('worse');
    expect(met({ history: D + 'FTO', gate: true })).toContain('guard');
    expect(met({ history: D + 'O', gate: false })).toEqual([]);
  });
});
