import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checks, FAULTS, faultRun, GOOD, passes, pidReport, pidRun, swing, type PidRun } from '../../src/labs/logic/pid-tuning';

const printed = (f: string) => readFileSync(`lesson-code/pid-tuning/${f}.py.out`, 'utf8');
const line = (name: string, run: PidRun) => pidReport(name, pidRun(run), run.target ?? 30);

describe('the PID tuning lab agrees with the lesson', () => {
  it('matches the manual tuning runs', () => {
    const out = printed('02_manual');
    const gains: [number, number, number][] = [[1, 0, 0], [2, 0, 0], [4, 0, 0], [6, 0, 0.1], [6, 0, 0.2], [6, 0, 0.3], [6, 4, 0.3], [6, 12, 0.3], [6, 40, 0.3]];
    for (const [kp, ki, kd] of gains) {
      expect(out).toContain(line(`  Kp ${kp} Ki ${String(ki).padStart(2)} Kd ${kd.toFixed(1)}`, { kp, ki, kd }));
    }
  });
  it('matches the checks on loop period, weight and step size', () => {
    const out = printed('05_checks');
    const tuned = { kp: 6, ki: 12, kd: 0.3 };
    for (const ms of [1, 10, 20, 30]) expect(out).toContain(line(`loop ${String(ms).padStart(2)} ms   `, { ...tuned, period: ms / 1000 }));
    for (const load of [1, 2, 3]) expect(out).toContain(line(`weight x${load}   `, { ...tuned, load }));
    for (const target of [10, 30, 90]) expect(out).toContain(line(`step ${String(target).padStart(2)} deg  `, { ...tuned, target }));
  });
  it('matches the classic Ziegler-Nichols run on the flat joint', () => {
    const ku = Number(/Ku = ([\d.]+)/.exec(printed('03_ultimate'))![1]);
    expect(ku).toBeCloseTo(0.05 / 0.02 + 0.05 ** 2 / 0.02, 1);
    expect(printed('04_rules')).toContain(line('  lying flat', { kp: 1.59, ki: 5.71, kd: 0.111, gravity: false }));
  });
});

describe('the tuning missions and faults', () => {
  const run = (kp: number, ki: number, kd: number, load = 1) => pidRun({ kp, ki, kd, load, seconds: 4 });
  it('can each be passed, and none is passed at the start', () => {
    expect(passes(run(6, 12, 0.3), 1, 15)).toBe(true);
    expect(passes(run(4, 10, 0.36), 0.4, 5)).toBe(true);
    for (const load of [1, 3]) expect(passes(run(3.6, 6, 0.4, load), 2, 25)).toBe(true);
    expect(passes(run(2, 0, 0), 2, 25)).toBe(false);
  });
  it('finds the steady swing near the ultimate gain of the lesson', () => {
    expect(swing(2).state).toBe('shrinking');
    expect(swing(2.66).state).toBe('steady');
    expect(swing(3.2).state).toBe('growing');
    const [a, b] = swing(2.66).peaks;
    expect(b! - a!).toBeCloseTo(0.56, 1);
  });
  it('gives every fault a different curve from the healthy joint and from the others', () => {
    const curve = (id: string) => faultRun(id).filter((_, i) => i % 400 === 0).map((p) => Math.round(p.deg)).join();
    const all = [...FAULTS.map((f) => curve(f.id)), pidRun(GOOD).filter((_, i) => i % 400 === 0).map((p) => Math.round(p.deg)).join()];
    expect(new Set(all).size).toBe(all.length);
    expect(checks('weak').find((c) => c.id === 'torque')!.result).toContain('0.90');
    expect(checks('offset').find((c) => c.id === 'angle')!.result).toBe('At the end the sensor reads 30° and the protractor reads 22°.');
  });
});
