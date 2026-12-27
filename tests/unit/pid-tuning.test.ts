import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pidReport, pidRun, type PidRun } from '../../src/labs/logic/pid-tuning';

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
