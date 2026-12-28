import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { grey, hsv, inspect, light, room, shoot, track, type Bgr, type Room } from '../../src/labs/logic/img';
import { met as gridMet } from '../../src/labs/goals/img-grid';
import { met as colourMet } from '../../src/labs/goals/img-colour';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const range = (a: number, b: number, s: number) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => Math.round((a + i * s) * 100) / 100);
const seen = (r: Room) => { const t = track(r); return colourMet({ lamp: r.lamp, bright: r.bright, ball: r.ball, onBall: t.onBall, steer: t.steer }); };

describe('the image labs', () => {
  it('turns orange into the grey the program prints', () => {
    expect(grey([30, 130, 230])).toBe(149);
    expect(out('images/02_colour.py')).toContain('[[149  29  76]');
    expect(light(6, 10)).toEqual([30, 130, 230]);
  });
  it('clips only above normal exposure', () => {
    const start = { exposure: 1, offset: 0, noise: 0 };
    expect(inspect(start, 0, 0)).toEqual({ clipped: 0, clip: false, lost: false, confused: false });
    expect(gridMet(inspect(start, 0, 0))).toEqual([]);
    expect(shoot(start).image[6]!.slice(7, 14).map((p) => p[2])).toEqual([189, 202, 216, 230, 216, 202, 189]);
    expect(shoot({ ...start, exposure: 2 }).image[6]!.slice(7, 14).map((p) => p[2])).toEqual(Array(7).fill(255));
  });
  it('keeps green shading when only red has clipped', () => {
    const green = shoot({ exposure: 2, offset: -60, noise: 0 }).image[6]!.slice(7, 14).map((p) => p[1]);
    expect(new Set(green).size).toBeGreaterThan(1);
  });
  it('needs the outline as well as a slider for every picture mission', () => {
    for (const exposure of range(0.25, 3, 0.25)) expect(gridMet(inspect({ exposure, offset: 0, noise: 0 }, 0, 0))).toEqual([]);
    for (const noise of range(0, 40, 2)) expect(gridMet(inspect({ exposure: 1, offset: 0, noise }, 0, 0))).toEqual([]);
    expect(gridMet(inspect({ exposure: 2, offset: 0, noise: 0 }, 6, 10))).toEqual(['clip']);
    expect(gridMet(inspect({ exposure: 2, offset: -60, noise: 0 }, 6, 10))).toContain('lost');
    const noisy = { exposure: 1, offset: 0, noise: 30 };
    expect(range(0, 11, 1).some((row) => range(0, 15, 1).some((col) => inspect(noisy, row, col).confused))).toBe(true);
    for (let row = 0; row < 12; row++) for (let col = 0; col < 16; col++) expect(inspect({ ...noisy, noise: 0 }, row, col).confused).toBe(false);
  });
  it('agrees with OpenCV on the colours in the program', () => {
    const rows = out('opencv/02_hsv.py').trim().split('\n').slice(1);
    for (const row of rows) {
      const n = row.trim().split(/\s+/).slice(3, 9).map(Number);
      const got = hsv(n.slice(0, 3) as Bgr);
      got.forEach((v, i) => expect(Math.abs(v - n[i + 3]!)).toBeLessThanOrEqual(1));
    }
  });
  it('steers as the program does, under both lamps', () => {
    const rows = out('opencv/03_steer.py').trim().split('\n');
    for (const row of rows) {
      const [, lamp, ball, x, steer] = row.match(/(\w+) +ball at +(\d+): found x = +([\d.]+), steer ([+-][\d.]+)/)!;
      const t = track({ ...room, lamp: lamp as Room['lamp'], ball: Number(ball) });
      expect(t.x!).toBeCloseTo(Number(x), 0);
      expect(t.steer!).toBeCloseTo(Number(steer), 1);
    }
  });
  it('passes no colour mission with one control, and each with several', () => {
    expect(seen(room)).toEqual([]);
    for (const lamp of ['warm', 'cool'] as const) expect(seen({ ...room, lamp })).toEqual([]);
    for (const ball of range(4, 27, 1)) expect(seen({ ...room, ball })).toEqual([]);
    for (const high of range(0, 40, 1)) expect(seen({ ...room, high })).toEqual([]);
    for (const low of range(0, 40, 1)) expect(seen({ ...room, low })).toEqual([]);
    for (const vmin of range(0, 250, 10)) expect(seen({ ...room, vmin })).toEqual([]);
    for (const bright of range(0.2, 1.5, 0.1)) expect(seen({ ...room, bright })).toEqual([]);
    expect(seen({ ...room, lamp: 'warm', ball: 6 })).toEqual(['fooled']);
    expect(seen({ ...room, lamp: 'warm', ball: 6, high: 17 })).toEqual(['left']);
    expect(track({ ...room, bright: 0.5 }).steer).toBeNull();
    expect(seen({ ...room, bright: 0.5, vmin: 80 })).toEqual(['dim']);
  });
});
