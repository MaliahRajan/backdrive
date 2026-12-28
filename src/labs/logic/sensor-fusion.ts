/** Wheels, gyro and position fixes in one filter. tests/unit/sensor-fusion.test.ts checks it against lesson-code/sensor-fusion/. */
import { noise } from './flt-noise';

export const DT = 0.1;
const SD_GYRO = 0.02, GYRO_BIAS = 0.005, SD_FIX = 0.05;
type Pose = [number, number, number];

/** Blend two readings of one thing, trusting each by 1 / variance. */
export function combine(a: number, sdA: number, b: number, sdB: number) {
  const wa = 1 / sdA ** 2, wb = 1 / sdB ** 2;
  return { value: (wa * a + wb * b) / (wa + wb), sd: (1 / (wa + wb)) ** 0.5, share: wa / (wa + wb) };
}

export function drive(seed = 2024) {
  const gauss = noise(seed);
  for (let i = 0; i < 10; i++) gauss();
  let pose: Pose = [0, 0, 0];
  return Array.from({ length: 200 }, (_, i) => {
    const t = i * DT, v = 0.3, w = t < 10 ? 0.3 : -0.3, slip = t >= 6 && t < 9;
    pose = [pose[0] + DT * v * Math.cos(pose[2]), pose[1] + DT * v * Math.sin(pose[2]), pose[2] + DT * w];
    const wheelV = v + 0.01 * gauss() + (slip ? 0.03 : 0);
    const wheelW = w + 0.02 * gauss() + (slip ? 0.4 : 0);
    const gyroW = w + GYRO_BIAS + SD_GYRO * gauss();
    const fx = pose[0] + SD_FIX * gauss(), fy = pose[1] + SD_FIX * gauss();
    return { pose, wheelV, wheelW, gyroW, fix: [fx, fy] as [number, number] };
  });
}

export interface Settings { gyro: boolean; sdWheel: number; fixes: boolean; delay: number }
type Mat = number[][];
const mul = (a: Mat, b: Mat): Mat => a.map((row) => b[0]!.map((_, j) => row.reduce((s, v, k) => s + v * b[k]![j]!, 0)));
const tr = (a: Mat): Mat => a[0]!.map((_, j) => a.map((row) => row[j]!));
const add = (a: Mat, b: Mat): Mat => a.map((row, i) => row.map((v, j) => v + b[i]![j]!));

export function fuse({ gyro, sdWheel, fixes, delay }: Settings, log = drive()) {
  let x: Pose = [0, 0, 0];
  let P: Mat = [[1e-4, 0, 0], [0, 1e-4, 0], [0, 0, 1e-4]];
  const lag = Math.round(delay / DT);
  const path: Pose[] = [];
  let squares = 0;
  log.forEach((row, i) => {
    let w = row.wheelW, sdW = sdWheel;
    if (gyro) ({ value: w, sd: sdW } = combine(row.wheelW, sdWheel, row.gyroW, SD_GYRO));
    const v = row.wheelV, c = Math.cos(x[2]), s = Math.sin(x[2]);
    x = [x[0] + DT * v * c, x[1] + DT * v * s, x[2] + DT * w];
    const F = [[1, 0, -DT * v * s], [0, 1, DT * v * c], [0, 0, 1]];
    const G = [[DT * c, 0], [DT * s, 0], [0, DT]];
    P = add(mul(mul(F, P), tr(F)), mul(mul(G, [[0.05 ** 2, 0], [0, sdW ** 2]]), tr(G)));
    if (fixes && i % 20 === 19) {
      const z = log[Math.max(i - lag, 0)]!.fix;
      const a = P[0]![0]! + SD_FIX ** 2, b = P[0]![1]!, d = P[1]![1]! + SD_FIX ** 2, det = a * d - b * b;
      const K = mul(P.map((r) => [r[0]!, r[1]!]), [[d / det, -b / det], [-b / det, a / det]]);
      const e = [z[0] - x[0], z[1] - x[1]];
      x = x.map((q, k) => q + K[k]![0]! * e[0]! + K[k]![1]! * e[1]!) as Pose;
      const KH = K.map((r) => [r[0]!, r[1]!, 0]);
      P = mul(KH.map((r, n) => r.map((q, m) => (n === m ? 1 : 0) - q)), P);
    }
    path.push(x);
    squares += (x[0] - row.pose[0]) ** 2 + (x[1] - row.pose[1]) ** 2;
  });
  const diff = x[2] - log.at(-1)!.pose[2];
  const heading = (Math.atan2(Math.sin(diff), Math.cos(diff)) * 180) / Math.PI;
  return { cm: 100 * Math.sqrt(squares / log.length), heading, path, truth: log.map((r) => r.pose) };
}
