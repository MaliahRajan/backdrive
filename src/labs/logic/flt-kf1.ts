/** One-number Kalman filter. tests/unit/flt-kf1.test.ts checks it against lesson-code/kalman-1d/. */
import { noise } from './flt-noise';

export interface Est { x: number; p: number }
export const predict = ({ x, p }: Est, move: number, q: number): Est => ({ x: x + move, p: p + q });
export function update({ x, p }: Est, z: number, r: number) {
  const k = p / (p + r);
  return { x: x + k * (z - x), p: (1 - k) * p, k };
}

export const STEPS = 40;
/** The lab's run. `procSd` and `sensorSd` are what the filter is told, in cm. The sensor really has 4 cm. */
export function run({ procSd, sensorSd, slip }: { procSd: number; sensorSd: number; slip: boolean }) {
  const gauss = noise(11);
  let truth = 250, est: Est = { x: 235, p: 225 }, k = 0; // the first guess is 15 cm out
  const rows: { t: number; truth: number; z: number; x: number; sd: number }[] = [];
  for (let i = 1; i <= STEPS; i++) {
    const moved = slip && i > 20 && i <= 30 ? 0 : 5; // cm in half a second
    truth += -moved + 0.5 * gauss();
    const z = truth + 4 * gauss();
    const u = update(predict(est, -5, procSd ** 2), z, sensorSd ** 2);
    est = u;
    k = u.k;
    rows.push({ t: i / 2, truth, z, x: est.x, sd: Math.sqrt(est.p) });
  }
  const rms = (f: (r: (typeof rows)[number]) => number) => Math.sqrt(rows.reduce((s, r) => s + (f(r) - r.truth) ** 2, 0) / rows.length);
  return { rows, k, rms: rms((r) => r.x), raw: rms((r) => r.z), worst: Math.max(...rows.map((r) => Math.abs(r.x - r.truth))) };
}
