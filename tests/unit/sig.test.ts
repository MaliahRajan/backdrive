import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { adc, apparent, jitter, pinCurrent, pwm, readings, regulate, sag } from '../../src/labs/logic/sig';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const row = (file: string, start: string) => out(file).split('\n').find((l) => l.trim().startsWith(start))!;

describe('signal lab maths matches the lesson programs', () => {
  it('heat in two regulators', () => {
    for (const load of [0.1, 0.5, 1, 2]) {
      const line = row('regulators/01_heat.py', `${load.toFixed(1)} A`);
      expect(line).toContain(`${regulate({ kind: 'linear', vin: 11.1, load }).heat.toFixed(2)} W`);
      expect(line).toContain(`${regulate({ kind: 'switching', vin: 11.1, load }).heat.toFixed(2)} W`);
    }
  });
  it('dropout and brownout', () => {
    for (const vin of [6, 5.5, 5]) expect(row('regulators/02_dropout.py', `${vin.toFixed(1)} V`)).toContain(`${regulate({ kind: 'linear', vin, load: 1 }).vout.toFixed(2)} V`);
    for (const emf of [12.6, 9, 8.4, 7.4]) {
      const s = sag({ emf, ohms: 0.2, start: 3, dropout: 2 });
      expect(row('regulators/03_brownout.py', `${emf.toFixed(1)} V`)).toContain(`computer gets ${s.rail.toFixed(2)} V  ${s.reset ? 'RESET' : 'ok'}`);
    }
  });
  it('late loops', () => {
    for (const [name, board, busy] of [['microcontroller', 'mcu', false], ['small computer    quiet', 'sbc', false], ['small computer    busy', 'sbc', true]] as const) {
      const j = jitter({ board, job: 'motors', period: 2, busy });
      const line = row('robot-computers/01_loops.py', name);
      expect(line).toContain(`${j.worst.toFixed(2)} ms`);
      expect(line.endsWith(` ${j.missed}`)).toBe(true);
    }
  });
  it('pins and PWM', () => {
    for (const duty of [25, 50, 75]) {
      const p = pwm({ duty, hz: 500 });
      expect(row('gpio-pwm/02_pwm.py', `${duty}%`)).toContain(`on ${p.on.toFixed(2)} ms, average ${p.average.toFixed(2)} V, value ${p.value}`);
    }
    expect(pinCurrent({ load: 'led', ohms: 0 }).over).toBe(true);
    expect(pinCurrent({ load: 'led', ohms: 330 }).over).toBe(false);
    expect(pinCurrent({ load: 'motor', ohms: 200 }).works).toBe(false);
  });
  it('converter and aliasing', () => {
    for (const battery of [12.6, 11.1, 9]) {
      const a = adc({ battery, top: 100, bottom: 27, bits: 12 });
      expect(row('analogue-signals/02_divider.py', `battery ${battery.toFixed(1).padStart(4)}`)).toContain(`pin ${a.pin.toFixed(3)} V -> reading ${String(a.reading).padStart(4)} -> ${a.shown.toFixed(3)} V`);
    }
    expect(apparent(9, 10)).toBe(1);
    expect(apparent(10, 10)).toBe(0);
    readings(9, 10).slice(0, 6).forEach(([, v], i) => expect(row('analogue-signals/03_alias.py', `0.${i} s`)).toContain(v.toFixed(3)));
  });
});
