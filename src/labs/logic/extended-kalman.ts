/** An extended Kalman filter for a pose. tests/unit/extended-kalman.test.ts checks it against lesson-code/extended-kalman/. */
import { noise } from './flt-noise';

export const POSTS: [number, number][] = [[2, 2], [-1.5, 1]];
export const DS = 0.1, TURN = 0.1;
const SD_DS = 0.005, SD_TURN = 0.01, SD_RANGE = 0.05, SD_BEARING = 0.05;

export type Vec = [number, number, number];
type Mat = number[][];
export const wrap = (a: number) => ((((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
const mul = (a: Mat, b: Mat): Mat => a.map((row) => b[0]!.map((_, j) => row.reduce((s, v, k) => s + v * b[k]![j]!, 0)));
const tr = (a: Mat): Mat => a[0]!.map((_, j) => a.map((row) => row[j]!));
const add = (a: Mat, b: Mat): Mat => a.map((row, i) => row.map((v, j) => v + b[i]![j]!));

export interface State { x: Vec; P: Mat }
export const start = (headingError: number): State => ({ x: [0, 0, headingError], P: [[0.01, 0, 0], [0, 0.01, 0], [0, 0, 0.04]] });

export function predict({ x, P }: State, ds = DS, turn = TURN): State {
  const m = x[2] + turn / 2, c = Math.cos(m), s = Math.sin(m);
  const F = [[1, 0, -ds * s], [0, 1, ds * c], [0, 0, 1]];
  const V = [[c, (-ds * s) / 2], [s, (ds * c) / 2], [0, 1]];
  const Q = mul(mul(V, [[SD_DS ** 2, 0], [0, SD_TURN ** 2]]), tr(V));
  return { x: [x[0] + ds * c, x[1] + ds * s, x[2] + turn], P: add(mul(mul(F, P), tr(F)), Q) };
}

export function update({ x, P }: State, z: [number, number], post: [number, number], wrapping = true): State {
  const dx = post[0] - x[0], dy = post[1] - x[1], q = dx * dx + dy * dy, r = Math.sqrt(q);
  const H = [[-dx / r, -dy / r, 0], [dy / q, -dx / q, -1]];
  const e = [z[0] - r, z[1] - (Math.atan2(dy, dx) - x[2])];
  if (wrapping) e[1] = wrap(e[1]!);
  const S = add(mul(mul(H, P), tr(H)), [[SD_RANGE ** 2, 0], [0, SD_BEARING ** 2]]);
  const [a, b, c, d] = [S[0]![0]!, S[0]![1]!, S[1]![0]!, S[1]![1]!];
  const det = a * d - b * c;
  const K = mul(mul(P, tr(H)), [[d / det, -b / det], [-c / det, a / det]]);
  const next = x.map((v, i) => v + K[i]![0]! * e[0]! + K[i]![1]! * e[1]!) as Vec;
  const KH = mul(K, H);
  return { x: next, P: mul(KH.map((row, i) => row.map((v, j) => (i === j ? 1 : 0) - v)), P) };
}

export interface Settings { posts: number; wrapping: boolean; error: number }
/** One lap of a circle of radius 1 m. `error` is how wrong the starting heading guess is, in degrees. */
export function run({ posts, wrapping, error }: Settings) {
  const gauss = noise(42);
  for (let i = 0; i < 10; i++) gauss();
  let truth: Vec = [0, 0, 0];
  let s = start((error * Math.PI) / 180);
  const rows: { truth: Vec; est: Vec; miss: number }[] = [];
  for (let step = 0; step < 63; step++) {
    const ds = DS + SD_DS * gauss(), turn = TURN + SD_TURN * gauss();
    truth = [truth[0] + ds * Math.cos(truth[2] + turn / 2), truth[1] + ds * Math.sin(truth[2] + turn / 2), truth[2] + turn];
    s = predict(s);
    for (let p = 0; p < POSTS.length; p++) {
      const post = POSTS[p]!;
      const dx = post[0] - truth[0], dy = post[1] - truth[1];
      // Draw the noise for every post, used or not, so that the drive is the same whatever the settings.
      const z: [number, number] = [Math.hypot(dx, dy) + SD_RANGE * gauss(), wrap(Math.atan2(dy, dx) - truth[2] + SD_BEARING * gauss())];
      if (p < posts) s = update(s, z, post, wrapping);
    }
    rows.push({ truth, est: s.x, miss: 100 * Math.hypot(s.x[0] - truth[0], s.x[1] - truth[1]) });
  }
  const late = rows.slice(31);
  return { rows, miss: Math.sqrt(late.reduce((a, r) => a + r.miss ** 2, 0) / late.length) };
}
