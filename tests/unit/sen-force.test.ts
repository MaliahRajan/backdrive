import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { detect } from '../../src/labs/logic/sen-force';
import { met } from '../../src/labs/goals/sen-force';

const out = readFileSync('lesson-code/force-touch/03_contact.py.out', 'utf8');

describe('touch lab', () => {
  it('matches the program', () => {
    for (const row of out.trim().split('\n').slice(1)) {
      const [, t, w, result] = row.match(/^\s*([\d.]+) N\s+(\d+)\s+(.*)$/)!;
      const r = detect(Number(t), Number(w));
      expect(result!.trim()).toBe(r.kind === 'missed' ? 'missed the touch' : r.kind === 'false' ? `false alarm at ${(r.at / 100).toFixed(2)} s` : `noticed after ${r.delay} ms`);
    }
  });
  it('can pass every mission, none at the start', () => {
    expect(met({ history: [] })).toEqual([]);
    expect(met({ history: ['1.2|1'] })).toEqual([]);
    expect(met({ history: ['1.2|1', '0.5|1', '2.5|5', '0.7|3', '1.2|25'] })).toEqual(['false', 'miss', 'quick', 'slow']);
  });
});
