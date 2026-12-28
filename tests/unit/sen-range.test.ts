import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { distanceCm, ping, speedOfSound } from '../../src/labs/logic/sen-range';
import { met } from '../../src/labs/goals/sen-range';

const out = readFileSync('lesson-code/range-sensors/01_echo.py.out', 'utf8');

describe('distance sensor lab', () => {
  it('matches the program', () => {
    for (const c of [0, 20, 40]) expect(out).toContain(`sound ${speedOfSound(c).toFixed(1)} m/s, 5830 us means ${distanceCm(5830, c).toFixed(1)} cm`);
  });
  it('can pass every mission, none at the start', () => {
    expect(met({ history: [] })).toEqual([]);
    expect(met({ history: ['sonar|100|0|0|20|20'] })).toEqual([]);
    expect(ping({ sensor: 'sonar', d: 100, tilt: 0, box: true, air: 20, assumed: 20 })).toBeCloseTo(60, 6);
    expect(met({ history: ['sonar|200|0|0|20|20', 'sonar|200|0|0|0|20', 'sonar|200|0|0|0|0', 'sonar|200|30|0|20|20', 'sonar|200|0|1|20|20', 'lidar|200|0|1|20|20'] })).toEqual(['cold', 'fix', 'lost', 'cone']);
  });
});
