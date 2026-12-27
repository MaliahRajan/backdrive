import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { angleFor, jumpLimit, lostSteps, pulseFor, simulate } from '../../src/labs/logic/steppers-servos';

const printed = (f: string) => readFileSync(`lesson-code/steppers-servos/${f}.out`, 'utf8');

describe('the stepper and servo labs agree with the lesson', () => {
  it('loses the steps the Python printed', () => {
    for (const [speed, accel] of [[2], [2.5], [3], [5], [5, 20]] as [number, number?][]) {
      const line = `${speed.toFixed(1)} rad/s, ${accel === undefined ? 'sudden start' : `ramp ${accel} rad/s²`}: ${lostSteps(simulate(speed, accel))} full steps lost`;
      expect(printed('03_lost.py')).toContain(line);
    }
    expect(printed('03_lost.py')).toContain(`${jumpLimit().toFixed(2)} rad/s`);
  });
  it('makes the pulses the Python printed', () => {
    for (const angle of [0, 45, 90, 180, 200]) {
      expect(printed('04_servo.py')).toContain(`${String(angle).padStart(3)} deg -> ${pulseFor(angle).toFixed(1).padStart(6)} us`);
    }
    expect(angleFor(pulseFor(63))).toBeCloseTo(63);
  });
});
