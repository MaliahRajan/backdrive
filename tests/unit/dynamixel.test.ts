import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ADDR, degToTicks, hex, le32, packet, PING, READ, statusPacket, WRITE } from '../../src/labs/logic/dynamixel';

const printed = (f: string) => readFileSync(`lesson-code/dynamixel/${f}.out`, 'utf8');
const show = (bytes: number[]) => bytes.map(hex).join(' ');

describe('the dynamixel lab agrees with the lesson', () => {
  it('builds the packets the Python printed', () => {
    const goal = (v: number) => packet(1, WRITE, [ADDR.goalPosition, 0, ...le32(v)]);
    for (const bytes of [packet(1, PING), packet(1, WRITE, [ADDR.torqueEnable, 0, 1]), goal(512), goal(1024), packet(1, READ, [ADDR.presentPosition, 0, 4, 0])])
      expect(printed('01_packet.py')).toContain(show(bytes));
  });
  it('builds the status replies printed in the protocol manual', () => {
    expect(show(statusPacket(1, [0x06, 0x04, 0x26]))).toBe('FF FF FD 00 01 07 00 55 00 06 04 26 65 5D');
    expect(show(statusPacket(1, le32(166)))).toBe('FF FF FD 00 01 08 00 55 00 A6 00 00 00 8C C0');
  });
  it('converts angles to ticks as the Python did', () => {
    for (const deg of [0, 90, 180, 270]) expect(printed('03_units.py')).toContain(`${deg} degrees = tick ${degToTicks(deg)}`);
  });
});
