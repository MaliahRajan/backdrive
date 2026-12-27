import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { drive, ktFromKv } from '../../src/labs/logic/brushless-motor';

const printed = (f: string) => readFileSync(`lesson-code/brushless-motor/${f}.out`, 'utf8');

describe('the brushless lab agrees with the lesson', () => {
  it('uses the same commutation table as the Python', () => {
    for (let rotor = 0; rotor < 360; rotor += 60) {
      const d = drive('six', rotor);
      const row = printed('01_sixstep.py').split('\n').find((l) => l.trim().startsWith(`${rotor} `))!;
      expect(row).toContain(d.code);
      expect(row).toContain(d.state);
    }
  });
  it('has the same six-step ripple', () => {
    const all = Array.from({ length: 3600 }, (_, i) => drive('six', (i + 0.5) / 10).torque);
    const mean = all.reduce((a, b) => a + b, 0) / all.length;
    expect(printed('03_ripple.py')).toContain(`lowest ${Math.min(...all).toFixed(3)}, highest ${Math.max(...all).toFixed(3)}, average ${mean.toFixed(3)}`);
  });
  it('loses torque with angle error as the Python printed', () => {
    for (const e of [7, 14, 35, 70]) expect(printed('03_ripple.py')).toContain(`${e.toFixed(1)} electrical: torque ${drive('foc', 20, e).torque.toFixed(3)}`);
  });
  it('gets Kt from Kv as printed', () => {
    for (const kv of [50, 100, 300, 900]) expect(printed('02_kv.py')).toContain(ktFromKv(kv).toFixed(4));
  });
});
