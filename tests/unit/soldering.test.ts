import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checks, CLAIMED, FAULTS, faultSetup, flowTime, report, temperature, verdict, FLOW, type Setup } from '../../src/labs/logic/soldering';

const printed = readFileSync('lesson-code/soldering/02_heat.py.out', 'utf8').trimEnd().split('\n');
const s = (joint: Setup['joint'], tip: Setup['tip'], contact: Setup['contact'], alloy: Setup['alloy'], tipC: number): Setup => ({ joint, tip, contact, alloy, tipC });

describe('the soldering heat lab agrees with the lesson', () => {
  it('prints every case the lesson program prints', () => {
    const cases = [
      s('pad', 'chisel', 'bridged', 'leaded', 340), s('pad', 'chisel', 'dry', 'leaded', 340), s('pad', 'chisel', 'oxidised', 'leaded', 340),
      s('pad', 'chisel', 'bridged', 'leaded', 220), s('plane', 'chisel', 'bridged', 'leaded', 340), s('plane', 'chisel', 'bridged', 'leaded', 400),
      s('plane', 'broad', 'bridged', 'leaded', 340), s('plane', 'chisel', 'bridged', 'free', 390), s('plane', 'broad', 'bridged', 'free', 390),
      s('splice', 'chisel', 'bridged', 'leaded', 340), s('splice', 'broad', 'bridged', 'leaded', 340),
    ];
    expect(cases.map(report)).toEqual(printed);
  });
  it('reaches the flow temperature at the time it reports', () => {
    const setup = s('pad', 'chisel', 'bridged', 'leaded', 340);
    expect(temperature(setup, flowTime(setup)!)).toBeCloseTo(FLOW.leaded, 6);
  });
});

describe('the soldering missions and faults', () => {
  it('can each be passed, and the starting bench passes none', () => {
    expect(verdict(s('pad', 'fine', 'dry', 'leaded', 340))).toBe('never');
    expect(verdict(s('pad', 'chisel', 'bridged', 'leaded', 340))).toBe('good');
    expect(verdict(s('plane', 'broad', 'bridged', 'free', 390))).toBe('good');
    expect(verdict(s('pad', 'chisel', 'bridged', 'leaded', 380))).toBe('hot');
    expect(verdict(s('plane', 'chisel', 'bridged', 'leaded', 340))).toBe('slow');
  });
  it('makes every fault misbehave and be told apart by one of the checks', () => {
    expect(verdict(CLAIMED)).toBe('good');
    for (const f of FAULTS) expect(verdict(faultSetup(f.id))).not.toBe('good');
    const answers = FAULTS.map((f) => checks(f.id).map((c) => c.result).join('|'));
    expect(new Set(answers).size).toBe(FAULTS.length);
  });
});
