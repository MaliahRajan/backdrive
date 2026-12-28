import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as arm from '../../src/labs/logic/singular';
import * as five from '../../src/labs/logic/fivebar';
import * as wheels from '../../src/labs/logic/wheels';
import * as traj from '../../src/labs/logic/trajectory';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const rows = (text: string) => text.split('\n').map((l) => l.trim().split(/[\s,()]+/).filter(Boolean));

describe('singularity lab maths', () => {
  it('matches the determinants', () => {
    for (const t2 of [90, 45, 10, 1]) expect(out('singularities/01_det.py')).toContain(`${String(t2).padStart(4)}   ${arm.det(t2).toFixed(5)}`);
  });
  it('matches the joint speeds', () => {
    for (const r of rows(out('singularities/02_speeds.py')).filter((r) => r.length === 5 && ['90', '30', '10', '3', '1'].includes(r[0]!))) {
      const [t2, a, b, c, d] = r.map(Number) as [number, number, number, number, number];
      const pull = arm.solve({ t2, dir: 180, speed: 0.1, method: 'exact', lambda: 0 }).joints!;
      const side = arm.solve({ t2, dir: 90, speed: 0.1, method: 'exact', lambda: 0 }).joints!;
      for (const [got, want] of [[pull[0], a], [pull[1], b], [side[0], c], [side[1], d]] as const) expect(got).toBeCloseTo(want, 1);
    }
  });
  it('matches the damped speeds', () => {
    const table = rows(out('singularities/03_damped.py')).filter((r) => r.length === 5 && r[0]!.startsWith('0.'));
    expect(table).toHaveLength(5);
    for (const r of table) {
      const [lambda, a, b, got, miss] = r.map(Number) as [number, number, number, number, number];
      const s = arm.solve({ t2: 3, dir: 180, speed: 0.1, method: 'damped', lambda });
      expect(s.joints![0]).toBeCloseTo(a, 1);
      expect(s.joints![1]).toBeCloseTo(b, 1);
      expect(Math.hypot(s.got.x, s.got.y)).toBeCloseTo(got, 3);
      expect(s.miss).toBeCloseTo(miss, 3);
    }
  });
  it('gives no exact answer for a straight arm', () => {
    expect(arm.solve({ t2: 0, dir: 90, speed: 0.1, method: 'exact', lambda: 0 }).joints).toBeNull();
  });
});

describe('five-bar lab maths', () => {
  it('closes on the targets of the program', () => {
    for (const [q1, q2, x, y] of [[123.5, 56.5, 0, 0.25], [104.1, 29.6, 0.08, 0.22]] as const) {
      const p = five.hand(q1, q2)!;
      expect(p.x).toBeCloseTo(x, 2);
      expect(p.y).toBeCloseTo(y, 2);
    }
    expect(five.hand(175, 5)).toBeNull();
  });
  it('matches the stiffness table', () => {
    const text = out('parallel-robots/02_stiffness.py');
    for (const [q1, q2, mm] of [[123.54, 56.46, 10.0], [104.1, 29.6, 11.6]] as const) {
      expect(five.give(q1, q2)!).toBeCloseTo(mm, 0);
      expect(text).toContain(`${mm.toFixed(1)} mm`);
    }
  });
});

describe('wheel lab maths', () => {
  it('matches radii and clipping', () => {
    expect(wheels.radius(0.15, 0.25)).toBeCloseTo(0.32, 9);
    expect(wheels.radius(0, 0.2)).toBeCloseTo(0.08, 9);
    expect(wheels.radius(...wheels.limit(0.18, 0.42, 'clip'))).toBeCloseTo(0.32, 3);
    expect(wheels.radius(...wheels.limit(0.18, 0.42, 'scale'))).toBeCloseTo(0.2, 9);
    expect(out('wheeled-robots/03_commands.py')).toContain('radius 0.320 m');
  });
  it('matches the quarter circle and the drift', () => {
    const quarter = wheels.arc(wheels.START, 0.16, 0.24, Math.PI / 2 / 0.5);
    expect(quarter.x).toBeCloseTo(0.4, 9);
    expect(quarter.y).toBeCloseTo(0.4, 9);
    expect((100 * wheels.arc(wheels.START, 0.2, 0.202, 5 / 0.201).y).toFixed(1)).toBe('77.1');
    expect(out('wheeled-robots/02_pose.py')).toContain('77.1 cm');
  });
});

describe('trajectory lab maths', () => {
  it('matches the sampled curves', () => {
    const text = out('trajectories/01_scaling.py');
    for (const shape of ['cubic', 'quintic'] as const) {
      for (const u of [0.25, 0.5, 0.75]) {
        const [angle, speed, accel] = traj.at({ shape, time: 1.5, accel: 0 }, u * 1.5)!;
        expect(text).toContain(`  ${(u * 1.5).toFixed(3)}  ${angle.toFixed(2).padStart(7)}  ${speed.toFixed(1).padStart(7)}  ${(Math.round(accel) + 0).toString().padStart(6)}`);
      }
    }
  });
  it('matches the fastest times', () => {
    expect(out('trajectories/02_fastest.py')).toContain('  90    1.225    1.406      1.083');
    expect(traj.judge({ shape: 'quintic', time: 1.407, accel: 0 })).toEqual({ possible: true, fast: false, harsh: false });
    expect(traj.judge({ shape: 'quintic', time: 1.4, accel: 0 }).fast).toBe(true);
    expect(traj.cruise({ time: 90 / 120 + 120 / 360, accel: 360 })).toBeCloseTo(120, 6);
    expect(traj.cruise({ time: 0.6, accel: 200 })).toBeNull();
  });
  it('ends a trapezoid where it should', () => {
    expect(traj.at({ shape: 'trapezoid', time: 1.1, accel: 360 }, 1.1)![0]).toBeCloseTo(90, 9);
  });
});

describe('missions', () => {
  const range = (min: number, max: number, step: number) => Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => Math.round((min + i * step) * 1000) / 1000);
  const reach = <S>(met: (s: S) => string[], states: S[]) => [...new Set(states.flatMap(met))].sort();
  it('can all be passed, and none before the learner acts', async () => {
    const s = await import('../../src/labs/goals/mov-singular');
    const base = { speed: 0.1, lambda: 0.02 } as const;
    const states = range(0, 150, 1).flatMap((t2) => range(0, 345, 15).flatMap((dir) => (['exact', 'damped'] as const).map((method) => ({ ...base, t2, dir, method, ran: true }))));
    expect(reach(s.met, states)).toEqual(['damped', 'over', 'side']);
    expect(s.met({ t2: 60, dir: 90, speed: 0.04, method: 'exact', lambda: 0.02, ran: false })).toEqual([]);
    expect(s.met({ t2: 60, dir: 90, speed: 0.04, method: 'exact', lambda: 0.02, ran: true })).toEqual([]);
    const f = await import('../../src/labs/goals/mov-fivebar');
    expect(reach(f.met, range(30, 180, 1).flatMap((q1) => range(0, 150, 1).map((q2) => ({ q1, q2, ran: true }))))).toEqual(['jam', 'soft', 'spot']);
    expect(f.met({ q1: 105, q2: 75, ran: true })).toEqual([]);
    const w = await import('../../src/labs/goals/mov-wheels');
    const move = (left: number, right: number, time: number, rule: 'clip' | 'scale' = 'scale') => ({ left, right, time, rule });
    expect(w.met({ moves: [] })).toEqual([]);
    expect(w.met({ moves: [move(0.2, 0.2, 1)] })).toEqual([]);
    expect(w.met({ moves: [move(-0.1, 0.1, 0.45), move(0.2, 0.2, 2.9), move(0.1, -0.1, 0.45)] })).toEqual(['dock']);
    expect(w.met({ moves: [move(-0.1, 0.1, 1.25), move(0.2, 0.2, 1), move(0.1, -0.1, 1.25)] })).toEqual(['side']);
    expect(w.met({ moves: [move(0.18, 0.4, 1, 'clip')] })).toEqual(['bent']);
    expect(w.met({ moves: [move(0.18, 0.4, 1, 'scale')] })).toEqual([]);
    const t = await import('../../src/labs/goals/mov-trajectory');
    const plans = (['constant', 'cubic', 'quintic', 'trapezoid'] as const).flatMap((shape) => range(0.6, 2.5, 0.02).flatMap((time) => range(100, 600, 20).map((accel) => ({ shape, time, accel, ran: true }))));
    expect(reach(t.met, plans)).toEqual(['over', 'quintic', 'trapezoid']);
    expect(t.met({ shape: 'constant', time: 2, accel: 200, ran: false })).toEqual([]);
  });
});
