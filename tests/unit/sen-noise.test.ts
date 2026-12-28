import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DATA, mean, stdev, take } from '../../src/labs/logic/sen-noise';
import { met } from '../../src/labs/goals/sen-noise';

const out = (f: string) => readFileSync(`lesson-code/sensor-noise/${f}.out`, 'utf8');

describe('noise lab', () => {
  it('uses the readings the program prints', () => {
    expect(out('01_readings.py').split('\n\n')[0]!.split(/\s+/).map(Number)).toEqual(DATA);
    expect(out('02_spread.py')).toContain(`mean ${mean(DATA).toFixed(3)} cm   standard deviation ${stdev(DATA).toFixed(3)} cm`);
  });
  it('matches the outlier program', () => {
    expect(out('03_outlier.py')).toContain('45.73');
    expect(take({ method: 'mean', n: 4, outliers: true, bias: false }).error).toBeLessThan(-3);
  });
  it('can rescue after a wreck at every count the slider allows', () => {
    for (let n = 1; n <= 50; n++) {
      if (take({ method: 'mean', n, outliers: true, bias: false }).error > -3) continue;
      expect(met({ history: [`mean|${n}|1|0`, 'median|50|1|0'] })).toContain('rescue');
    }
  });
  it('can pass every mission, none at the start', () => {
    expect(met({ history: [] })).toEqual([]);
    expect(met({ history: ['one|1|0|0'] })).toEqual([]);
    expect(met({ history: ['one|1|0|0', 'mean|50|0|0', 'mean|50|1|0', 'median|50|1|0', 'mean|50|0|1'] })).toEqual(['average', 'wreck', 'rescue', 'bias']);
  });
});
