import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { battery, current, fused, MARGIN, ohmFirstQuestion, ohmQuestion, RATINGS, right, rightFuse, robot, runtimeQuestion } from '../../src/labs/logic/electronics';
import { met as ohm } from '../../src/labs/goals/el-ohm';
import { met as runtime } from '../../src/labs/goals/el-runtime';
import { met as fuse } from '../../src/labs/goals/el-fuse';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
/** A repeatable random source. */
const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('electronics lab maths matches the lesson programs', () => {
  it("uses Ohm's law", () => {
    for (const v of [5, 11.1]) for (const r of [100, 10, 1]) expect(out('voltage-current/01_ohm.py')).toContain(`${v.toFixed(1).padStart(5)} V across ${r.toFixed(1).padStart(5)} ohm: ${current(v, r).toFixed(3).padStart(6)} A`);
  });
  it('estimates power and run time', () => {
    const base = { ah: 2.2, c: 5 };
    for (const [computer, motor, watts, minutes] of [[1, 0, '5.88', '199.3'], [2, 0.5, '22.86', '51.3'], [2, 1.5, '45.06', '26.0']] as const) {
      const b = battery({ ...base, computer, motor });
      expect(b.watts.toFixed(2)).toBe(watts);
      expect(b.minutes.toFixed(1)).toBe(minutes);
      expect(out('power-batteries/02_runtime.py')).toContain(`${minutes.padStart(6)} minutes`);
      expect(out('power-batteries/01_power.py')).toContain(`${watts.padStart(5)} W  ${b.amps.toFixed(2).padStart(5)} A`);
    }
    expect(battery({ ah: 2.2, computer: 2, motor: 1.5, c: 1 }).over).toBe(true);
    expect(battery({ ah: 2.2, computer: 2, motor: 1.5, c: 2 }).over).toBe(false);
  });
  it('judges fuses as the program does', () => {
    for (const r of [3, 4, 5, 7.5, 10, 20]) {
      const verdict = r < 4.06 ? 'blows with nothing wrong' : r < 4.06 / MARGIN ? 'too little margin' : r > 8 ? 'lets the wire overheat' : 'suits this load and wire';
      expect(out('power-safety/01_fuse.py')).toContain(`${String(r).padStart(4)} A fuse: ${verdict}`);
    }
    expect(rightFuse(4.06, 8)).toBe(7.5);
    expect(fused(4.06, 3, 8)).toBe('blows');
    expect(fused(12, 20, 8)).toBe('hot');
  });
  it('sets fair questions', () => {
    const random = seeded(1);
    for (let i = 0; i < 300; i++) {
      for (const q of [ohmQuestion(random), ohmFirstQuestion(random), runtimeQuestion(random)]) {
        expect(right(q.answer.toFixed(q.unit === 'A' ? 2 : 0), q)).toBe(true);
        expect(right('', q)).toBe(false);
      }
      const bot = robot(random);
      expect(RATINGS).toContain(rightFuse(bot.normal, bot.wire));
    }
  });
  it('passes nothing at the start, and everything can be passed', () => {
    const load = { ah: 2.2, computer: 1, motor: 0, c: 5, streak: 0 };
    expect([...ohm({ volts: 5, ohms: 25, streak: 0 }), ...runtime(load), ...fuse({ fuse: 10, wire: 8, event: '', streak: 0 })]).toEqual([]);
    expect(ohm({ volts: 10, ohms: 20, streak: 2 })).toEqual(['half', 'work']);
    expect(ohm({ volts: 11.1, ohms: 1, streak: 0 })).toEqual(['short']);
    expect(runtime({ ah: 3.4, computer: 1.5, motor: 0.5, c: 5, streak: 2 })).toEqual(['long', 'work']);
    expect(runtime({ ...load, c: 1, computer: 2, motor: 1.5 })).toEqual(['over']);
    expect(fuse({ fuse: 3, wire: 8, event: 'run', streak: 0 })).toEqual(['nuisance']);
    expect(fuse({ fuse: 20, wire: 8, event: 'motor', streak: 3 })).toEqual(['cook', 'right']);
    expect(fuse({ fuse: 10, wire: 3, event: 'run', streak: 0 })).toEqual([]);
    expect(out('power-safety/02_stop.py')).toContain('button and latching relay:  stopped');
  });
});
