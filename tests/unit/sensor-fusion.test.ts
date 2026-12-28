import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { combine, fuse, type Settings } from '../../src/labs/logic/sensor-fusion';
import { encode, met } from '../../src/labs/goals/est-fusion';

const out = (name: string) => readFileSync(`lesson-code/sensor-fusion/${name}.out`, 'utf8').trim().split('\n');
const s = (gyro: boolean, fixes: boolean, sdWheel = 0.2, delay = 0): Settings => ({ gyro, sdWheel, fixes, delay });

describe('sensor fusion', () => {
  it('combines two rates as 01_two_rates.py does', () => {
    for (const line of out('01_two_rates.py').slice(2)) {
      const [sd, share, value] = line.replace(/\|/g, ' ').trim().split(/\s+/);
      const r = combine(0.4, Number(sd), 0, 0.02);
      expect([r.share.toFixed(3), r.value.toFixed(3)]).toEqual([share, value]);
    }
  });
  it('matches 02_fuse.py and 03_mistakes.py', () => {
    const rows = [...out('02_fuse.py').slice(1), ...out('03_mistakes.py').slice(1)].map((l) => l.trim().split(/\s+/).slice(-2));
    const cases = [s(false, false), s(true, false), s(true, true), s(false, true), s(true, true), s(true, true, 0.002), s(true, true, 0.2, 1), s(true, true, 0.2, 2)];
    cases.forEach((c, i) => {
      const r = fuse(c);
      expect([r.cm.toFixed(1), r.heading.toFixed(1)]).toEqual(rows[i]);
    });
  });
  it('needs two deliberate runs for each mission', () => {
    const pass = (...h: Settings[]) => met({ history: h.map(encode) });
    expect(pass()).toEqual([]);
    for (const one of [s(false, false), s(true, false), s(true, true, 0.2, 2), s(true, false, 0.002)]) expect(pass(one)).toEqual([]);
    expect(pass(s(false, false), s(true, false))).toEqual(['gyro']);
    expect(pass(s(true, false), s(true, false, 0.002))).toEqual(['liar']);
    expect(pass(s(true, true), s(true, true, 0.2, 2))).toEqual(['late']);
  });
});
