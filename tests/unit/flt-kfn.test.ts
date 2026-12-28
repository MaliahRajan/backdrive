import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { step, type State } from '../../src/labs/logic/flt-kfn';
import { encode, met } from '../../src/labs/goals/flt-kfn';

describe('two-number Kalman filter', () => {
  it('matches 02_filter.py', () => {
    let s: State = { p: 0, v: 0, pp: 16, pv: 0, vv: 100 };
    for (const line of readFileSync('lesson-code/kalman/02_filter.py.out', 'utf8').trim().split('\n').slice(1)) {
      const [, z, kp, kv, p, v] = line.trim().split(/\s+/);
      const next = step(s, Number(z), 4);
      expect([next.kp.toFixed(3), next.kv.toFixed(3), next.p.toFixed(2), next.v.toFixed(2)]).toEqual([kp, kv, p, v]);
      s = next;
    }
  });
  it('needs deliberate runs for each mission', () => {
    const pass = (...h: [number, boolean][]) => met({ history: h.map(([accelSd, brake]) => encode({ accelSd, brake })) });
    expect(pass()).toEqual([]);
    for (const brake of [false, true]) expect(pass([8, brake])).toEqual([]);
    expect(pass([8, false], [1, false])).toContain('calm');
    expect(pass([1, true])).toEqual(['lag']);
    expect(pass([1, true], [8, true])).toContain('react');
  });
});
