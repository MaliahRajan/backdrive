/** The maths behind the complementary filter lab. tests/unit/flt-comp.test.ts checks it against lesson-code/complementary-filter/. */
import { noise } from './flt-noise';

export const G = 9.81;
export const DT = 0.01;
export const SECONDS = 20;
const deg = 180 / Math.PI;

export const alphaFor = (tau: number, dt = DT) => tau / (tau + dt);
export const blend = (angle: number, rate: number, acc: number, alpha: number, dt = DT) => alpha * (angle + rate * dt) + (1 - alpha) * acc;

/** The made-up test: the board tips to 20° between 4 s and 6 s. */
export const trueTilt = (t: number) => (t < 4 ? 0 : t < 6 ? (t - 4) * 10 : 20);

/** Tilt, in degrees, that a still-minded accelerometer reports while the board speeds up at `a` m/s². */
export function accelTilt(tilt: number, a: number, nx = 0, nz = 0) {
  const t = tilt / deg;
  return Math.atan2(a * Math.cos(t) + G * Math.sin(t) + nx, -a * Math.sin(t) + G * Math.cos(t) + nz) * deg;
}

export interface Run { tau: number; bias: number; push: boolean; shake?: number }
export interface Row { t: number; truth: number; acc: number; angle: number }
export function run({ tau, bias, push, shake = 0.5 }: Run) {
  const gauss = noise(7);
  const alpha = alphaFor(tau);
  const rows: Row[] = [];
  let angle = 0;
  for (let i = 1; i <= SECONDS / DT; i++) {
    const t = i / 100;
    const truth = trueTilt(t);
    const rate = (truth - trueTilt((i - 1) / 100)) / DT + bias;
    const nx = gauss() * shake, nz = gauss() * shake;
    const acc = accelTilt(truth, push && i > 1000 && i <= 1300 ? 3 : 0, nx, nz);
    angle = blend(angle, rate, acc, alpha);
    rows.push({ t, truth, acc, angle });
  }
  const miss = rows.map((r) => Math.abs(r.angle - r.truth));
  return { rows, end: miss.at(-1)!, worst: Math.max(...miss), nearPush: Math.max(...miss.slice(1000, 1500)) };
}
