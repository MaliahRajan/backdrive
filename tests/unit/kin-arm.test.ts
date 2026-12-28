import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dhFrame, handFreedoms, handVelocity, ikRun, type Kind } from '../../src/labs/logic/kin-arm';
import { met as joints } from '../../src/labs/goals/kin-joints';
import { met as frames, type Target } from '../../src/labs/goals/kin-dh';
import { met as velocity } from '../../src/labs/goals/kin-velocity';
import { met as ik, type Tried } from '../../src/labs/goals/kin-ik';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const range = (a: number, b: number, s: number) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);
const KINDS: Kind[] = ['none', 'turn', 'slide', 'across'];

describe('kinematics lab maths matches the lesson programs', () => {
  it('counts hand freedoms', () => {
    for (const line of out('joints-dof/02_hand.py').trim().split('\n').slice(1)) {
      const [, names, p, both] = line.match(/^(.*?)\s{2,}(\d)\s+(\d)$/)!;
      const f = handFreedoms(names!.split(' + ') as Kind[]);
      expect([f.position, f.pose]).toEqual([Number(p), Number(both)]);
    }
  });
  it('builds a DH frame', () => {
    const f = dhFrame({ alpha: 90, a: 0.2, d: 0.1, theta: 0 });
    const show = (v: number[]) => `(${v.map((n) => (Math.round(n * 1000) / 1000 + 0).toFixed(3).padStart(6)).join(', ')})`;
    for (const v of [f.x, f.y, f.z, f.p]) expect(out('dh-parameters/01_one_joint.py')).toContain(show(v));
  });
  it('gives the hand velocity', () => {
    // The first two joints of the program's arm with no tool match J from derivatives-jacobians.
    const { total } = handVelocity(30, 60, 10, -20);
    const rad = Math.PI / 180;
    expect(total.x).toBeCloseTo(-25 * 10 * rad + -15 * -20 * rad, 9);
    expect(total.y).toBeCloseTo(20 * Math.cos(30 * rad) * 10 * rad, 9);
  });
  it('steps towards a target like the programs', () => {
    const text = out('numerical-ik/01_newton.py');
    for (let n = 0; n < 8; n++) {
      const r = ikRun({ x: 10, y: 25, t1: 0, t2: 30, method: 'plain' }, n);
      const line = text.split('\n')[n + 1]!;
      expect(line).toContain(`(${r.t1.toFixed(2).padStart(7)}, ${r.t2.toFixed(2).padStart(7)})`);
    }
    const damped = ikRun({ x: 40, y: 10, t1: 30, t2: 60, method: 'damped' }, 200);
    expect((damped.miss * 10).toFixed(1)).toBe('62.3');
  });
});

describe('kinematics missions', () => {
  const passed = new Set<string>();
  const note = (lab: string, ids: string[]) => ids.forEach((i) => passed.add(`${lab}:${i}`));
  it('pass with the controls, and not at the start', () => {
    expect(joints({ slots: ['turn', 'none', 'none'], counted: false })).toEqual([]);
    expect(joints({ slots: ['turn', 'none', 'none'], counted: true })).toEqual([]);
    for (const a of KINDS) for (const b of KINDS) for (const c of KINDS) note('joints', joints({ slots: [a, b, c], counted: true }));
    expect(frames({ alpha: 0, a: 10, d: 0, theta: 0, target: 'A', checked: true })).toEqual([]);
    for (const alpha of range(-90, 90, 30)) for (const a of range(0, 30, 5)) for (const d of range(-20, 20, 5)) for (const theta of range(-180, 180, 15))
      for (const target of ['A', 'B', 'C', 'D'] as Target[]) note('dh', frames({ alpha, a, d, theta, target, checked: true }));
    expect(velocity({ t1: 30, t2: 60, w1: 0, w2: 0, moving: true })).toEqual([]);
    for (const t1 of range(-90, 180, 15)) for (const t2 of range(-180, 180, 15)) for (const w1 of range(-60, 60, 5)) for (const w2 of range(-60, 60, 5)) note('velocity', velocity({ t1, t2, w1, w2, moving: true }));
    const start: Tried = { x: 25, y: 15, t1: 0, t2: 30, method: 'plain', steps: 0 };
    expect(ik(start)).toEqual([]);
    expect(ik({ ...start, steps: 1 })).toEqual([]);
    expect(ik({ ...start, steps: 30 })).toEqual([]);
    expect(ik({ ...start, x: -20, y: 10, steps: 30 })).not.toContain('leap');
    for (const [x, y] of [[-20, 10], [25, 15], [40, 10]] as const) for (const t1 of range(-180, 180, 45)) for (const t2 of range(-180, 180, 5)) for (const method of ['plain', 'damped'] as const)
      note('ik', ik({ x, y, t1, t2, method, steps: 30 }));
    expect([...passed].sort()).toEqual(['dh:a', 'dh:b', 'dh:c', 'dh:d', 'ik:far', 'ik:leap', 'ik:other', 'ik:solve', 'joints:area', 'joints:full', 'joints:line', 'joints:stiff', 'velocity:fast', 'velocity:still', 'velocity:straight']);
  }, 120_000);
});
