import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { encode, estimate, tiltFrom, type Measure } from '../../src/labs/logic/sen-imu';
import { met } from '../../src/labs/goals/sen-imu';

const out = (f: string) => readFileSync(`lesson-code/imu/${f}.out`, 'utf8');
const start: Measure = { sensor: 'accel', tilt: 0, accel: 0, seconds: 1, bias: 0.5 };

describe('IMU lab', () => {
  it('matches the programs', () => {
    expect(tiltFrom(1.7, 9.66).toFixed(1)).toBe('10.0');
    for (const a of [0.5, 1, 2, 4]) expect(out('02_moving.py')).toContain(`${a.toFixed(1)} m/s²   ${estimate({ ...start, accel: a }).toFixed(1).padStart(10)} deg`);
  });
  it('can pass every mission, none at the start', () => {
    const run = (...m: Partial<Measure>[]) => met({ history: m.map((x) => encode({ ...start, ...x })) });
    expect(run()).toEqual([]);
    expect(run({})).toEqual([]);
    expect(run({ tilt: 15 }, { tilt: -15 })).toEqual(['level']);
    expect(run({}, { accel: 2 })).toEqual(['fool']);
    expect(run({ sensor: 'gyro', seconds: 20 })).toEqual(['drift']);
    expect(run({ sensor: 'gyro', accel: 2 })).toEqual(['turn']);
  });
});
