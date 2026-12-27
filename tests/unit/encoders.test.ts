import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { angleError, change, decode, sample, speedByCounting } from '../../src/labs/logic/encoders';

const printed = (f: string) => readFileSync(`lesson-code/encoders/${f}.out`, 'utf8');

describe('the encoder labs agree with the lesson', () => {
  it('decodes single steps and flags double ones', () => {
    expect(decode(0b00, 0b10)).toBe(1);
    expect(decode(0b00, 0b01)).toBe(-1);
    expect(decode(0b11, 0b11)).toBe(0);
    expect(decode(0b00, 0b11)).toBeNull();
  });
  it('loses counts at the rates the Python printed', () => {
    for (const rate of [20000, 5000, 3000, 2000, 1600, 1300]) {
      const { count, errors } = sample(4000, rate);
      expect(printed('01_decode.py')).toContain(`looked ${String(rate).padStart(5)} times: count ${String(count).padStart(6)}, impossible jumps ${errors}`);
    }
  });
  it('estimates speed as the Python did', () => {
    for (const period of [0.001, 0.01, 0.1]) {
      const v = speedByCounting(period, 1000, 0.5, 2000);
      expect(printed('02_speed.py')).toContain(`readings from ${Math.min(...v).toFixed(3)} to ${Math.max(...v).toFixed(3)}`);
    }
  });
  it('wraps and errs as the Python did', () => {
    const readings = [4000, 4060, 20, 90, 30, 4050];
    let total = 4000;
    readings.slice(1).forEach((r, i) => { total += change(readings[i]!, r); });
    expect(total).toBe(4050);
    expect(change(4060, 20)).toBe(56);
    const worst = (offset: number, gain: number) => Math.max(...Array.from({ length: 3600 }, (_, d) => Math.abs(angleError(d / 10, offset, gain)))).toFixed(2);
    expect(printed('03_absolute.py')).toContain(`offset of 2%:     worst error ${worst(0.02, 1)}`);
    expect(printed('03_absolute.py')).toContain(`too large:     worst error ${worst(0, 1.02)}`);
  });
});
