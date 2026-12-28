import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { armTorque, drive, halvingTests, probe, simError, speedUp, stopGap } from '../../src/labs/logic/basics';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');

describe('Robot basics lab maths matches the lesson programs', () => {
  it('drives at the wall', () => {
    const rows = out('what-is-a-robot/01_loop.py').trim().split('\n').slice(1);
    const run = drive({ speed: 20, stopAt: 30, stuck: false });
    expect(run.gaps).toHaveLength(rows.length);
    expect(run.gap).toBe(30);
    expect(drive({ speed: 20, stopAt: 30, stuck: true }).crashed).toBe(true);
  });
  it('stops late when readings are far apart', () => {
    for (const [period, gap] of [[0.05, 30], [0.1, 28], [0.5, 20], [1, 20], [1.5, 0]] as const) {
      expect(stopGap({ speed: 40, period, delay: 0 })).toBeCloseTo(gap, 6);
      expect(out('sense-think-act/01_period.py')).toContain(`${period.toFixed(2)} s    ${gap.toFixed(1).padStart(5)} cm`);
    }
    expect(stopGap({ speed: 60, period: 0.1, delay: 0.3 })).toBeCloseTo(10, 6);
  });
  it('holds or drops the cup', () => {
    for (const length of [0.1, 0.2, 0.3]) expect(out('force-speed-torque/03_torque.py')).toContain(`${length.toFixed(1)} m arm needs ${armTorque({ mass: 0.5, length, angle: 0 }).toFixed(2)} N·m`);
  });
  it('adds up time steps', () => {
    for (const steps of [4, 20, 100, 400]) {
      expect(out('first-simulation/02_speed_up.py')).toContain(`${speedUp({ steps, acceleration: 0.5 }).at(-1)![1].toFixed(3)} m   ${simError({ steps, acceleration: 0.5 }).toFixed(1).padStart(5)} cm`);
    }
  });
  it('halves the chain', () => {
    const rows = out('fault-finding/01_halving.py').trim().split('\n').slice(1);
    rows.forEach((row, broken) => expect(Number(row.trim().split(/\s+/).at(-1))).toBe(halvingTests(broken)));
    expect([probe(3, 4, false, false), probe(4, 4, false, false), probe(6, 2, true, false), probe(6, 2, true, true)]).toEqual([true, false, true, false]);
  });
});
