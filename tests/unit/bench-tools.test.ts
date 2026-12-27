import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAULTS, ohms, powered, read, type Setup } from '../../src/labs/logic/bench-tools';

const printed = (f: string) => readFileSync(`lesson-code/bench-tools/${f}.out`, 'utf8');
const base: Setup = { mode: 'volts', power: true, red: 2, black: 3, limit: 0.1 };

describe('the bench lab agrees with the lesson', () => {
  it('reads what the Python printed for every harness', () => {
    const show = (r: number) => (r > 40e6 ? 'open' : r.toFixed(1));
    for (const { id } of FAULTS) {
      const line = printed('04_checks.py').split('\n').find((l) => l.startsWith(`${id} `))!;
      const cells = line.split(/[\s|]+/);
      expect(cells.slice(1, 5)).toEqual([[2, 3], [0, 2], [1, 3], [0, 1]].map(([a, b]) => show(ohms(id, a!, b!))));
      const p = powered(id, 0.1);
      expect(p.v[2]! - p.v[3]!).toBeCloseTo(Number(cells[5]), 2);
      expect(p.amps * 1000).toBeCloseTo(Number(cells[6]), 1);
    }
  });
  it('shows reversed wires as a negative voltage', () => {
    expect(read('crossed', base).display).toBe('-12.00 V');
    expect(read('none', base).display).toBe('12.00 V');
  });
  it('refuses resistance and continuity with the power on', () => {
    expect(read('none', { ...base, mode: 'ohms' }).display).toBe('----');
    expect(read('none', { ...base, mode: 'beep' }).display).toBe('----');
  });
  it('beeps on a sound wire and not across a good board', () => {
    expect(read('none', { ...base, mode: 'beep', power: false, red: 0, black: 2 }).display).toContain('BEEP');
    expect(read('none', { ...base, mode: 'beep', power: false }).display).not.toContain('BEEP');
  });
  it('blows the fuse across the supply only when the limit allows enough current', () => {
    const across: Setup = { ...base, mode: 'amps', red: 0, black: 1 };
    expect(read('none', across).blows).toBeUndefined();
    expect(read('none', across).value).toBeCloseTo(0.1);
    expect(read('none', { ...across, limit: 3 }).blows).toBe(true);
    expect(read('none', { ...across, limit: 3, fuseBlown: true }).value).toBe(0);
  });
});
