import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cablePull, travelAfterLoss } from '../../src/labs/logic/saturation-safety';

const printed = readFileSync('lesson-code/saturation-safety/04_watchdog.py.out', 'utf8').split('\n');

describe('the watchdog lab agrees with the lesson', () => {
  it('matches the travel and final speed the Python printed', () => {
    for (const [timeout, name] of [[0, 'no watchdog'], [0.5, 'timeout 500 ms'], [0.1, 'timeout 100 ms'], [0.04, 'timeout  40 ms']] as const) {
      const trace = cablePull(timeout);
      const line = printed.find((l) => l.startsWith(name))!;
      expect(line).toContain(`moved ${travelAfterLoss(trace).toFixed(1).padStart(5)} deg`);
      expect(line).toContain(`${((trace.at(-1)!.speed * 180) / Math.PI).toFixed(0).padStart(4)} deg/s`);
    }
  });
  it('stays tripped once tripped', () => {
    const trace = cablePull(0.1);
    const first = trace.findIndex((p) => p.tripped);
    expect(first).toBeGreaterThan(0);
    expect(trace.slice(first).every((p) => p.tripped)).toBe(true);
  });
});
