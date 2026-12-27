import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { geared, holdLevel, needs } from '../../src/labs/logic/choosing-motor';

const printed = (f: string) => readFileSync(`lesson-code/choosing-motor/${f}.out`, 'utf8');

describe('the choosing-motor lab agrees with the lesson', () => {
  it('computes the same needs as the Python', () => {
    const n = needs();
    const out = printed('01_needs.py');
    expect(out).toContain(`${n.speed.toFixed(2)} rad/s`);
    expect(out).toContain(`${n.accel.toFixed(2)} rad/s²`);
    expect(out).toContain(`holding torque    ${n.hold.toFixed(3)}`);
    expect(out).toContain(`worst-case torque ${n.peak.toFixed(3)}`);
  });
  it('heats the winding and reflects the rotor as printed', () => {
    for (const ratio of [1, 5, 10, 20, 50, 100]) {
      const line = printed('04_ratio.py').split('\n').find((l) => l.startsWith(`N = ${String(ratio).padStart(3)}:`))!;
      const h = holdLevel(ratio, needs().hold);
      expect(line).toContain(`${h.amps.toFixed(2)} A`);
      expect(line).toContain(h.temp < 125 ? `${Math.round(h.temp)} °C` : 'over 125');
      expect(line).toContain(`(${geared(ratio, 0.5, 0.2, 0.8).rotorShare.toFixed(2)} x load)`);
    }
  });
  it('passes the 20:1 drive and fails a ratio that is too low', () => {
    const good = geared(20, 0.5, 0.2, 0.8);
    expect(Object.values(good.ok).every(Boolean)).toBe(true);
    expect(printed('03_screen.py')).toContain(`cont ${good.cont.toFixed(2).padStart(5)}`);
    expect(geared(10, 0.5, 0.2, 0.8).ok.continuous).toBe(false);
  });
});
