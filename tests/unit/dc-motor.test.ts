import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MOTOR, settledRise, steady, warm } from '../../src/labs/logic/dc-motor';

const printed = (f: string) => readFileSync(`lesson-code/dc-motor/${f}.out`, 'utf8').trim().split('\n');

describe('the DC motor lab agrees with the lesson', () => {
  it('finds the currents and speeds the Python printed', () => {
    const rows = printed('02_line.py').slice(1).map((l) => l.trim().split(/\s+/));
    expect(rows).toHaveLength(5);
    for (const [load, amps, emf, speed] of rows) {
      const got = steady(MOTOR.SUPPLY, Number(load) / 1000);
      expect(got.amps.toFixed(2)).toBe(amps);
      expect((got.speed * MOTOR.KE).toFixed(2)).toBe(emf);
      expect(got.speed.toFixed(0)).toBe(speed);
    }
  });
  it('warms by the amounts the Python printed', () => {
    for (const line of printed('03_heat.py')) {
      const amps = Number(line.split(' A:')[0]);
      expect(line).toContain(`rise ${warm(amps, 10).toFixed(0).padStart(3)} K after 10 s`);
      const passes = /after (\d+) s$/.exec(line.split('passes 80 K ')[1] ?? '');
      if (passes) {
        expect(warm(amps, Number(passes[1]))).toBeGreaterThan(MOTOR.LIMIT);
        expect(warm(amps, Number(passes[1]) - 1)).toBeLessThanOrEqual(MOTOR.LIMIT);
      } else expect(settledRise(amps)).toBeLessThan(MOTOR.LIMIT);
    }
  });
  it('levels off where the long simulation does', () => {
    expect(warm(1, 3600)).toBeCloseTo(settledRise(1), 1);
    expect(settledRise(5)).toBe(Infinity);
  });
});
