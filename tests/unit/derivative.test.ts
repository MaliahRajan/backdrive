import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNT, jitter, measures, simulatePd } from '../../src/labs/logic/derivative';

const lines = (f: string) => readFileSync(`lesson-code/derivative/${f}.out`, 'utf8').split('\n');

describe('the derivative lab agrees with the lesson', () => {
  it('matches the filtered step responses Python printed', () => {
    for (const ms of [0, 5, 20, 100, 200, 400]) {
      const m = measures(simulatePd({ kp: 2, kd: 0.35, tau: ms / 1000, seconds: 3 }).trace);
      const line = lines('04_filter.py').find((l) => l.startsWith(`filter ${String(ms).padStart(3)} ms`));
      expect(line).toContain(`overshoot ${String(Math.round(m.overshoot)).padStart(2)}%, settled after ${m.settled.toFixed(2)} s`);
    }
  });
  it('matches the derivative kick', () => {
    const out = lines('02_kick.py');
    for (const [i, limit] of [Infinity, 0.6].entries()) {
      for (const [j, on] of (['error', 'measurement'] as const).entries()) {
        const { trace, asked } = simulatePd({ kp: 2, kd: 0.35, on, limit, seconds: 1.5 });
        const line = out[i * 3 + 1 + j]!;
        expect(line).toContain(`${asked[0]!.toFixed(1)} N·m`);
        expect(line).toContain(`highest angle ${measures(trace).peak.toFixed(3)} rad`);
      }
    }
  });
  it('has the noise level Python measured, and filtering lowers it', () => {
    const printed = Number(lines('03_noise.py').find((l) => l.startsWith('loop  1 ms'))!.match(/gives ([\d.]+) N·m rms/)![1]);
    expect(Math.abs(jitter(0.35) - printed) / printed).toBeLessThan(0.03);
    expect(jitter(0.35, 0.02)).toBeLessThan(jitter(0.35) / 10);
    expect((0.35 * COUNT) / 0.001).toBeCloseTo(0.537, 3);
  });
});
