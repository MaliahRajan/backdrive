import { describe, expect, it } from 'vitest';
import { crc16, packet, PING, READ, stuff } from '../../src/labs/logic/dynamixel';
import { defaults, energy, run } from '../../src/labs/logic/pendulum';
import { paramCount, rmse, roundTrip } from '../../src/labs/logic/quant';
import { gapMm, minWidthMm, padGapMm } from '../../src/labs/logic/kicad';
import { realWeights, winner } from '../../src/labs/logic/reward';
import { solve } from '../../src/labs/logic/leg';
import { centroid, make, sobel, threshold } from '../../src/labs/logic/vision';
import { resample, rollout, samples } from '../../src/labs/logic/imitate';

describe('dynamixel protocol 2.0', () => {
  it('matches the ROBOTIS ping example for ID 1', () => {
    expect(packet(1, PING)).toEqual([0xff, 0xff, 0xfd, 0x00, 0x01, 0x03, 0x00, 0x01, 0x19, 0x4e]);
  });
  it('matches the ROBOTIS read example (present position, ID 1)', () => {
    expect(packet(1, READ, [0x84, 0x00, 0x04, 0x00])).toEqual([0xff, 0xff, 0xfd, 0x00, 0x01, 0x07, 0x00, 0x02, 0x84, 0x00, 0x04, 0x00, 0x1d, 0x15]);
  });
  it('stuffs a header pattern inside the body', () => {
    expect(stuff([0x03, 0xff, 0xff, 0xfd, 0x01])).toEqual([0x03, 0xff, 0xff, 0xfd, 0xfd, 0x01]);
  });
  it('crc of nothing is zero', () => expect(crc16([])).toBe(0));
});

describe('pendulum', () => {
  const start = { q: 1.2, v: 0 };
  const p = { ...defaults, dt: 0.02 };
  const e0 = energy(start, p);
  it('explicit Euler gains energy', () => expect(energy(run(start, p, 'euler', 10), p)).toBeGreaterThan(e0 * 1.5));
  it('semi-implicit Euler and RK4 stay close', () => {
    for (const k of ['semi-implicit', 'rk4'] as const) expect(Math.abs(energy(run(start, p, k, 10), p) - e0) / e0).toBeLessThan(0.1);
  });
  it('damping removes energy', () => expect(energy(run(start, { ...p, damping: 0.5 }, 'rk4', 10), p)).toBeLessThan(e0 * 0.1));
});

describe('quantisation', () => {
  const w = Array.from({ length: 200 }, (_, i) => Math.sin(i) * 2);
  it('error falls as bits rise', () => expect(rmse(w, roundTrip(w, 8))).toBeLessThan(rmse(w, roundTrip(w, 4))));
  it('keeps zero exact', () => expect(roundTrip([-1, 0, 3], 8)[1]).toBe(0));
  it('counts weights and biases', () => expect(paramCount([2, 3, 1])).toBe(13));
});

describe('board rules', () => {
  it('needs about 0.3 mm for 1 A on 1 oz copper', () => expect(minWidthMm(1)).toBeCloseTo(0.3, 1));
  it('wider for more current', () => expect(minWidthMm(3)).toBeGreaterThan(minWidthMm(1) * 3));
  it('reports crossing traces as overlapping', () => {
    expect(gapMm([{ x: 0, y: 0 }, { x: 4, y: 4 }], 0.2, [{ x: 0, y: 4 }, { x: 4, y: 0 }], 0.2)).toBeLessThan(0);
  });
});

describe('other labs', () => {
  it('the real reward weights favour walking', () => expect(winner(realWeights).id).toBe('walk'));
  it('removing the lift-feet reward favours something else', () => expect(winner({ ...realWeights, airTime: 0, slip: 0 }).id).not.toBe('walk'));
  it('the knee respects its limit', () => expect(solve({ thigh: 1, shin: 1, hip: 0, knee: 120, kneeMin: 0, kneeMax: 90 }).kneeAngle).toBe(90));
  it('finds a blob and its edges', () => {
    const m = make(10, 10);
    for (let y = 2; y < 5; y++) for (let x = 6; x < 9; x++) m.d[y * 10 + x] = 200;
    expect(centroid(threshold(m, 100))).toMatchObject({ x: 7, y: 3, n: 9 });
    expect(Math.max(...sobel(m).d)).toBe(255);
  });
  it('imitation follows a demonstration from its start', () => {
    const demo = resample([{ x: 0, y: 0 }, { x: 10, y: 0 }], 1);
    const path = rollout(samples([demo]), { x: 0, y: 0 }, 8);
    expect(path.at(-1)!.x).toBeCloseTo(8, 5);
  });
});

describe('the KiCad lab checks pads as well as traces', () => {
  it('reports copper laid over the other net\'s pad', () => {
    expect(padGapMm([{ x: 2, y: 8 }, { x: 2, y: 4.75 }, { x: 18, y: 8 }], 0.6, [{ x: 2, y: 4 }], 0.5)).toBeLessThan(0);
  });
});
