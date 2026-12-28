import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BAUDS, frame, i2c, pullOhms, receive } from '../../src/labs/logic/buses';
import { met as uart } from '../../src/labs/goals/bus-uart';
import { met as wire } from '../../src/labs/goals/bus-i2c';

const out = (f: string) => readFileSync(`lesson-code/serial-buses/${f}.out`, 'utf8');

describe('UART', () => {
  it('builds the frame the program prints', () => {
    expect(out('01_uart.py')).toContain(`[${frame(65).join(', ')}]`);
  });
  it('reads what the program reads', () => {
    for (const [, tx, rx, value, note] of out('01_uart.py').matchAll(/sent at (\d+), read at (\d+): got +(\d+), (.+)/g)) {
      const got = receive(65, Number(tx), Number(rx));
      expect(got.value).toBe(Number(value));
      expect(got.framing).toBe(note === 'framing error');
    }
  });
  it('always reads matched speeds', () => {
    for (const b of BAUDS) for (let v = 0; v < 256; v++) expect(receive(v, b, b)).toMatchObject({ value: v, framing: false });
  });
  it('has missions that are all reachable', () => {
    const passed = new Set(BAUDS.flatMap((tx) => BAUDS.flatMap((rx) => [65, 85, 48, 122].flatMap((byte) => uart({ byte, tx, rx })))));
    expect([...passed].sort()).toEqual(['fast', 'framing', 'silent']);
    expect(uart({ byte: 65, tx: 9600, rx: 9600 })).toEqual([]);
  });
});

describe('I²C pull-ups', () => {
  it('matches the program', () => {
    const rows = [...out('02_pullup.py').matchAll(/^ *(\d+) +(\d+) +(\d+) +(\d+) +(\d+) +([\d.]+)$/gm)];
    expect(rows).toHaveLength(7);
    for (const [, board, modules, pf, ohms, rise, sink] of rows) {
      const r = i2c({ board: Number(board), modules: Number(modules), pf: Number(pf), speed: 100000 });
      expect(r.ohms.toFixed(0)).toBe(ohms);
      expect(r.rise.toFixed(0)).toBe(rise);
      expect(r.sink.toFixed(2)).toBe(sink);
    }
  });
  it('has no pull-up when there is none', () => expect(pullOhms(0, 0)).toBe(Infinity));
  it('has missions that are reachable, and none at the start', () => {
    const passed = new Set<string>();
    for (const board of [0, 1800]) for (let modules = 0; modules <= 5; modules++)
      for (let pf = 20; pf <= 400; pf += 10) for (const speed of [100000, 400000]) wire({ board, modules, pf, speed }).forEach((id) => passed.add(id));
    expect([...passed].sort()).toEqual(['fast', 'slow', 'strong']);
    expect(wire({ board: 0, modules: 1, pf: 100, speed: 100000 })).toEqual([]);
  });
});

it('SPI program swaps the two bytes', () => {
  expect(execFileSync('python3', ['03_spi.py'], { cwd: 'lesson-code/serial-buses', encoding: 'utf8' })).toContain('0x2d and 0xb4');
});
