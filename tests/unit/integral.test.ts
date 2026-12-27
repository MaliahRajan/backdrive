import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kiLimit, simulate } from '../../src/labs/logic/integral';

const printed = (f: string) => readFileSync(`lesson-code/integral/${f}.out`, 'utf8');
const deg = (r: number) => (r * 180) / Math.PI;

describe('the integral labs agree with the lesson', () => {
  it('holds the arm at the angles the Python printed', () => {
    const blocks = printed('02_hold.py').split('Kp 5, ').slice(1);
    for (const [i, ki] of [0, 4].entries()) {
      const trace = simulate({ kp: 5, ki, seconds: 10 });
      for (const s of [1, 3, 6, 10]) {
        const p = trace[s / 0.0005 - 1]!;
        const line = blocks[i]!.split('\n').find((l) => l.includes(`t = ${String(s).padStart(2)} s`))!;
        expect(Number(/angle\s+(\S+) deg/.exec(line)![1])).toBeCloseTo(deg(p.angle), 1);
        expect(line).toContain(`I ${p.iTorque >= 0 ? '+' : ''}${p.iTorque.toFixed(2)}`);
      }
    }
  });
  it('crosses from settling to growing at Kp·b/J', () => {
    expect(kiLimit(5)).toBeCloseTo(12.5);
    expect(printed('03_ki.py')).toContain('below 12.5');
    for (const ki of [1, 4, 10, 15]) {
      const late = simulate({ kp: 5, ki, seconds: 12 }).filter((p) => p.t > 10);
      const worst = deg(Math.max(...late.map((p) => Math.abs(p.angle)))).toFixed(1);
      const line = printed('03_ki.py').split('\n').find((l) => l.startsWith(`Ki ${String(ki).padStart(2)}:`))!;
      expect(line).toContain(`${worst.padStart(5)} deg at 10-12 s`);
    }
  });
  it('winds up and recovers as the Python printed', () => {
    for (const mode of ['none', 'clamp', 'freeze'] as const) {
      const trace = simulate({ kp: 5, ki: 4, seconds: 10, limit: 2, held: 3, block: -Math.PI / 6, mode });
      const line = printed('04_windup.py').split('\n').find((l) => l.startsWith(mode))!;
      expect(line).toContain(`I term at release ${trace[3 / 0.0005 - 1]!.iTorque.toFixed(2)}`);
      expect(line).toContain(`highest ${deg(Math.max(...trace.map((p) => p.angle))).toFixed(1).padStart(5)} deg`);
    }
  });
});
