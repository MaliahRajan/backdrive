import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mustStop, run } from '../../src/labs/logic/python-call';
import { met } from '../../src/labs/goals/py-call';

const lines = (file: string) => readFileSync(`lesson-code/python-functions/${file}.out`, 'utf8').trim().split('\n');
const py = (b: boolean) => (b ? 'True' : 'False');

describe('python-functions lab maths matches the lesson programs', () => {
  it('answers like must_stop', () => {
    expect([mustStop(80), mustStop(25), mustStop(40, 50)].map(py)).toEqual(lines('01_def.py').slice(0, 3));
    expect(py(run({ gap: 40, limit: 50, style: 'named', body: 'return' }).answer)).toBe(lines('01_def.py')[3]);
  });
  it('passes missions only after a call', () => {
    const s = { gap: 40, limit: 30, style: 'order', body: 'return', called: true } as const;
    expect(met({ ...s, style: 'swapped', called: false })).toEqual([]);
    expect(met(s)).toEqual([]);
    expect(met({ ...s, style: 'swapped' })).toEqual(['wrong']);
    expect(met({ ...s, gap: 25, limit: 10, style: 'default' })).toEqual(['ignored']);
    expect(met({ ...s, body: 'print' })).toEqual(['none']);
  });
});
