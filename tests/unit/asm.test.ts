import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as wire from '../../src/labs/logic/asm-wire';
import { span } from '../../src/labs/logic/asm-route';
import { joint, preload, pressure } from '../../src/labs/logic/asm-bolt';
import { arm, attempt, FAULTS, FULL, LIMIT, STEPS } from '../../src/labs/logic/asm-arm';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8').trim().split('\n');
const nums = (line: string) => (line.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('wire maths matches the lesson programs', () => {
  it('sizes', () => {
    for (const line of out('wiring-connectors/01_gauge.py').slice(1)) {
      const [awg, , mm2, milliohm] = nums(line);
      expect(wire.area(awg!)).toBeCloseTo(mm2!, 3);
      expect(wire.ohmPerMetre(awg!) * 1000).toBeCloseTo(milliohm!, 1);
    }
  });
  it('volts left', () => {
    for (const line of out('wiring-connectors/02_drop.py').slice(2, 5)) {
      const [awg, ...volts] = nums(line);
      [0.3, 1, 3].forEach((length, i) => expect(wire.feed({ awg: awg!, length, amps: 1.47, poor: false }).end).toBeCloseTo(volts[i]!, 2));
    }
  });
  it('one reading stands out for each bad contact', () => {
    for (const bad of wire.BADS) expect(wire.PIECES.map((_, i) => wire.reading(i, bad)).filter((v) => v > 0.1)).toHaveLength(1);
  });
});

it('cable span matches the program', () => {
  for (const line of out('wiring-harness/01_route.py').slice(1)) {
    const [angle, on, above] = nums(line);
    expect(span({ h: 0, a: 40, b: 40, length: 0 }, angle!)).toBeCloseTo(on!, 1);
    expect(span({ h: 20, a: 40, b: 40, length: 0 }, angle!)).toBeCloseTo(above!, 1);
  }
});

it('clamp maths matches the program', () => {
  for (const line of out('mechanical-assembly/01_clamp.py').slice(2)) {
    const [torque, force, head, washer, holds] = nums(line);
    expect(preload(torque!)).toBeCloseTo(force!, 0);
    expect(pressure(torque!, false)).toBeCloseTo(head!, 1);
    expect(pressure(torque!, true)).toBeCloseTo(washer!, 1);
    expect(joint({ screws: 2, torque: torque!, washer: false, mass: 1 }).holds).toBeCloseTo(holds!, 2);
  }
});

describe('arm', () => {
  it('torques match the program', () => {
    for (const line of out('first-build/01_torque.py').slice(1)) {
      const [grams, shoulder, elbow] = nums(line);
      const a = arm({ q1: 0, q2: 0, grams: grams! });
      expect(a.shoulderTorque).toBeCloseTo(shoulder!, 3);
      expect(a.elbowTorque).toBeCloseTo(elbow!, 3);
      expect(a.shoulderTorque <= LIMIT).toBe(line.trim().endsWith('yes'));
    }
  });
  it('positions match the program', () => {
    for (const line of out('first-build/02_reach.py')) {
      const [, q1, , q2, x, y, low] = nums(line);
      const a = arm({ q1: q1!, q2: q2!, grams: 0 });
      expect(a.tip.x * 1000).toBeCloseTo(x!, 1);
      expect(a.tip.y * 1000).toBeCloseTo(y!, 1);
      expect(a.low * 1000).toBeCloseTo(low!, 1);
    }
  });
  it('every fault can be found and the build finished', () => {
    for (const [fault] of FAULTS) {
      let done = 0, step = 1;
      while (step <= STEPS.length && attempt(step, done, fault).pass) done = step++;
      expect(step).toBeLessThanOrEqual(STEPS.length);
      for (; step <= STEPS.length; step++) { expect(attempt(step, done, null).pass).toBe(true); done = step; }
      expect(attempt(FULL, done, null).pass).toBe(true);
      expect(attempt(FULL, 0, fault).broke).toBe(true);
    }
  });
});

type Value = number | boolean;
const both = [false, true];
const labs: Record<string, { start: Record<string, Value>; grid: Record<string, Value[]> }> = {
  'asm-wire-drop': { start: { awg: 26, length: 0.5, amps: 1, poor: false, found: false }, grid: { awg: [20, 22, 24, 30], length: [0.5, 2, 3], amps: [1, 2, 3], poor: both, found: both } },
  'asm-cable-route': { start: { h: 20, a: 40, b: 40, length: 100 }, grid: { h: [0, 10, 20], a: [20, 35, 40], b: [20, 35, 40], length: [60, 70, 80, 90, 100] } },
  'asm-bolt': { start: { screws: 2, torque: 0.05, washer: false, mass: 1 }, grid: { screws: [2, 3, 4], torque: [0.05, 0.15, 0.25, 0.6], washer: both, mass: [0.5, 1] } },
  'asm-arm-load': { start: { q1: 90, q2: 0, grams: 50 }, grid: { q1: [90, 40, 0, -45], q2: [0, -45], grams: [50, 100] } },
  'asm-arm-bringup': { start: { done: 0, broke: false, named: false }, grid: { done: [0, 6], broke: both, named: both } },
};
const modules = import.meta.glob<{ tasks: { id: string }[]; met: (s: never) => string[] }>('../../src/labs/goals/asm-*.ts', { eager: true });

describe.each(Object.entries(labs))('%s missions', (lab, { start, grid }) => {
  const { tasks, met } = modules[`../../src/labs/goals/${lab}.ts`]!;
  it('none passes at the start and each can be passed', () => {
    expect(met(start as never)).toEqual([]);
    const left = new Set(tasks.map((t) => t.id));
    const search = (keys: string[], state: Record<string, Value>) => {
      const [key, ...rest] = keys;
      if (!key) { for (const id of met(state as never)) left.delete(id); return; }
      for (const value of grid[key]!) search(rest, { ...state, [key]: value });
    };
    search(Object.keys(grid), {});
    expect([...left]).toEqual([]);
  });
});
