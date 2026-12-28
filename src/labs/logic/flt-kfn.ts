/** A two-number Kalman filter: position and speed. tests/unit/flt-kfn.test.ts checks it against lesson-code/kalman/. */
import { noise } from './flt-noise';

export const DT = 0.5;
export interface State { p: number; v: number; pp: number; pv: number; vv: number }
/** `pp`, `pv` and `vv` are the three different entries of the 2 by 2 covariance matrix. */
export function step(s: State, z: number, accelSd: number, r = 16) {
  const a = accelSd ** 2, t = DT;
  const p = s.p + t * s.v, v = s.v;
  const pp = s.pp + 2 * t * s.pv + t * t * s.vv + (a * t ** 4) / 4;
  const pv = s.pv + t * s.vv + (a * t ** 3) / 2;
  const vv = s.vv + a * t * t;
  const kp = pp / (pp + r), kv = pv / (pp + r);
  const e = z - p;
  return { p: p + kp * e, v: v + kv * e, pp: (1 - kp) * pp, pv: (1 - kp) * pv, vv: vv - kv * pv, kp, kv };
}
export const start: State = { p: 0, v: 0, pp: 16, pv: 0, vv: 100 };

export function run({ accelSd, brake }: { accelSd: number; brake: boolean }) {
  const gauss = noise(5);
  let s: State = start, truth = 0, last = 0;
  const rows: { t: number; truth: number; speed: number; v: number; raw: number; miss: number }[] = [];
  for (let i = 1; i <= 40; i++) {
    const speed = brake && i > 20 ? 0 : 10;
    truth += speed * DT;
    const z = truth + 4 * gauss();
    s = step(s, z, accelSd);
    rows.push({ t: i * DT, truth, speed, v: s.v, raw: (z - last) / DT, miss: Math.abs(s.p - truth) });
    last = z;
  }
  const late = rows.slice(9);
  const rms = (f: (r: (typeof rows)[number]) => number) => Math.sqrt(late.reduce((a, r) => a + (f(r) - r.speed) ** 2, 0) / late.length);
  return { rows, rms: rms((r) => r.v), rawRms: rms((r) => r.raw), at12: rows[23]!.v - rows[23]!.speed, worst: Math.max(...late.map((r) => r.miss)) };
}
