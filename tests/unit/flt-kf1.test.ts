import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { predict, update, type Est } from '../../src/labs/logic/flt-kf1';
import { encode, met } from '../../src/labs/goals/flt-kf1';

const out = (f: string) => readFileSync(`lesson-code/kalman-1d/${f}.out`, 'utf8').trim().split('\n').slice(1);

describe('one-number Kalman filter', () => {
  it('matches 02_filter.py', () => {
    let est: Est = { x: 100, p: 25 };
    for (const line of out('02_filter.py')) {
      const [, xp, pp, z, k, x, p] = line.trim().split(/\s+/);
      const pred = predict(est, -5, 1);
      expect([pred.x.toFixed(2), pred.p.toFixed(2)]).toEqual([xp, pp]);
      const u = update(pred, Number(z), 16);
      expect([u.k.toFixed(3), u.x.toFixed(2), u.p.toFixed(2)]).toEqual([k, x, p]);
      est = u;
    }
  });
  it('matches 01_combine.py', () => {
    const u = update({ x: 50, p: 1 }, 54, 9);
    expect(out('01_combine.py')[1]).toContain(`${u.x.toFixed(2)}`);
  });
  it('needs deliberate runs for each mission', () => {
    const pass = (...h: [number, number, boolean][]) => met({ history: h.map(([procSd, sensorSd, slip]) => encode({ procSd, sensorSd, slip })) });
    expect(pass()).toEqual([]);
    for (const slip of [false, true]) expect(pass([0.5, 4, slip])).toEqual([]);
    expect(pass([5, 4, false], [0.5, 4, false])).toContain('quiet');
    expect(pass([0.1, 4, true])).toEqual(['stubborn']);
    expect(pass([0.1, 4, true], [3, 4, true])).toContain('recover');
  });
});
