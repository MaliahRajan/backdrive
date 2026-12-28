import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { arbitrate, link, type Wiring } from '../../src/labs/logic/canbus';
import { met as diff } from '../../src/labs/goals/bus-diff';
import { met as arb } from '../../src/labs/goals/bus-arb';

const out = (f: string) => readFileSync(`lesson-code/can-rs485/${f}.out`, 'utf8');
const WIRINGS: Wiring[] = ['single', 'flat', 'twisted'];
const IDS = [0x010, 0x080, 0x100, 0x101, 0x120, 0x200, 0x400, 0x7ff];

describe('differential pair', () => {
  it('counts the errors the program counts', () => {
    const rows = [...out('01_noise.py').matchAll(/^ *([\d.]+) +(\d+) +(\d+) +(\d+)$/gm)];
    expect(rows).toHaveLength(6);
    for (const [, amp, ...want] of rows) expect(WIRINGS.map((w) => link(w, Number(amp)).errors)).toEqual(want.map(Number));
  });
  it('has missions that are reachable, and none at the start', () => {
    const passed = new Set(WIRINGS.flatMap((wiring) => Array.from({ length: 13 }, (_, i) => diff({ wiring, amp: i / 2 })).flat()));
    expect([...passed].sort()).toEqual(['clean', 'pair', 'single']);
    expect(diff({ wiring: 'single', amp: 0.5 })).toEqual([]);
  });
});

describe('arbitration', () => {
  it('gives the order the program prints', () => {
    expect(out('02_arbitrate.py').match(/.+(?= sends its frame)/g)).toEqual(['right wheel', 'left wheel', 'battery']);
    expect(arbitrate([0x101, 0x100, 0x400])).toMatchObject({ winners: [1], lostAt: [10, null, 0] });
  });
  it('lets the lowest identifier win', () => {
    for (const a of IDS) for (const b of IDS) for (const c of IDS) {
      const ids = [a, b, c];
      expect(arbitrate(ids).winners).toEqual(ids.flatMap((v, n) => (v === Math.min(...ids) ? [n] : [])));
    }
  });
  it('has missions that are reachable, and none at the start', () => {
    const passed = new Set(IDS.flatMap((a) => IDS.flatMap((b) => IDS.flatMap((c) => arb({ left: a, right: b, battery: c })))));
    expect([...passed].sort()).toEqual(['late', 'reverse', 'same']);
    expect(arb({ left: 0x100, right: 0x200, battery: 0x400 })).toEqual([]);
  });
});
