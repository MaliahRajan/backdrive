import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bounce, peakForce, torqueStep } from '../../src/labs/logic/elastic';
import { met, type State } from '../../src/labs/goals/des-sea';

const out = readFileSync('lesson-code/other-actuators/03_sea.py.out', 'utf8');

describe('series elastic lab maths matches the lesson program', () => {
  it('hits the wall', () => {
    expect(out).toContain(`rigid            ${peakForce(null, 0.5).toFixed(0).padStart(6)} N`);
    for (const k of [500, 100, 20, 5]) {
      expect(out).toContain(`${String(k).padStart(4)} N·m/rad   ${peakForce(k, 0.5).toFixed(0).padStart(6)} N    ${bounce(k).toFixed(1).padStart(6)} Hz   ${torqueStep(k).toFixed(3).padStart(6)} N·m`);
    }
  });
  it('has reachable missions, none at the start', () => {
    const start: State = { drive: 'rigid', spring: 100, speed: 0.2, ran: false };
    expect(met(start)).toEqual([]);
    expect(met({ ...start, ran: true })).toEqual([]);
    expect(met({ ...start, speed: 0.6, ran: true })).toEqual(['hit']);
    expect(met({ ...start, drive: 'spring', spring: 5, ran: true })).toEqual(['sense']);
    expect(met({ drive: 'spring', spring: 25, speed: 0.5, ran: true })).toEqual(['both']);
  });
});
