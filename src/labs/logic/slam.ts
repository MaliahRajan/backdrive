/** A position-only pose graph for a loop through the flat. Matches lesson-code/slam/_slam.py. */
import { CELL, MAP, type Square } from './flat';
import { random } from './mcl';
import { beam } from './occupancy';

export type Point = [number, number];
const CORNERS: Square[] = [[3, 8], [14, 8], [14, 13], [21, 13], [21, 5], [14, 5], [14, 8], [3, 8]];
const squares: Square[] = [CORNERS[0]!];
CORNERS.slice(1).forEach(([c1, r1], k) => {
  const [c0, r0] = CORNERS[k]!, n = Math.abs(c1 - c0) + Math.abs(r1 - r0);
  for (let s = 1; s <= n; s++) squares.push([c0 + ((c1 - c0) * s) / n, r0 + ((r1 - r0) * s) / n]);
});
export const TRUTH: Point[] = squares.filter((_, i) => i % 2 === 0).map(([c, r]) => [c * CELL + CELL / 2, r * CELL + CELL / 2]);
export const LAST = TRUTH.length - 1;

const rng = random(3);
export const ODOMETRY: Point[] = TRUTH.slice(1).map((b, k) => {
  const x = b[0] - TRUTH[k]![0] + 1.2 + rng.gauss(2);
  const y = b[1] - TRUTH[k]![1] - 0.8 + rng.gauss(2);
  return [x, y];
});
export const SCANS: Point[][] = TRUTH.map(([x, y]) => {
  const points: Point[] = [];
  for (let i = 0; i < 16; i++) {
    const angle = ((22.5 * i + 1) * Math.PI) / 180;
    let [distance, hit] = beam(MAP, x, y, angle) as [number, boolean];
    if (hit) {
      distance += rng.gauss(2);
      points.push([distance * Math.cos(angle), distance * Math.sin(angle)]);
    }
  }
  return points;
});

export const TRUE_CLOSURES: Point[] = [[3, 23], [0, 26]];
export const FALSE_CLOSURE: Point = [5, 16];

export function deadReckon(upto = LAST) {
  const poses: Point[] = [TRUTH[0]!];
  for (const [dx, dy] of ODOMETRY.slice(0, upto)) poses.push([poses.at(-1)![0] + dx, poses.at(-1)![1] + dy]);
  return poses;
}

/** Weighted least squares by the normal equations, solved by elimination. */
export function optimise(closures: Point[], weight = 10, upto = LAST): Point[] {
  const n = upto + 1;
  const A = Array.from({ length: n }, () => new Array<number>(n + 2).fill(0));
  const add = (i: number, j: number, z: Point, w: number) => {
    A[i]![i]! += w; A[j]![j]! += w; A[i]![j]! -= w; A[j]![i]! -= w;
    for (const axis of [0, 1]) { A[j]![n + axis]! += w * z[axis]!; A[i]![n + axis]! -= w * z[axis]!; }
  };
  for (let k = 0; k < upto; k++) add(k, k + 1, ODOMETRY[k]!, 1);
  for (const [i, j] of closures) add(i, j, [0, 0], weight);
  A[0]![0]! += 1; A[0]![n]! += TRUTH[0]![0]; A[0]![n + 1]! += TRUTH[0]![1];
  for (let c = 0; c < n; c++) for (let r = c + 1; r < n; r++) {
    const f = A[r]![c]! / A[c]![c]!;
    for (let k = c; k < n + 2; k++) A[r]![k]! -= f * A[c]![k]!;
  }
  const out = Array.from({ length: n }, () => [0, 0] as Point);
  for (let r = n - 1; r >= 0; r--) for (const axis of [0, 1]) {
    let sum = A[r]![n + axis]!;
    for (let k = r + 1; k < n; k++) sum -= A[r]![k]! * out[k]![axis]!;
    out[r]![axis] = sum / A[r]![r]!;
  }
  return out;
}

export function wallDistance(x: number, y: number) {
  let best = Infinity;
  MAP.forEach((line, r) => [...line].forEach((m, c) => {
    if (m === '#') best = Math.min(best, Math.hypot(Math.max(c * CELL - x, 0, x - (c + 1) * CELL), Math.max(r * CELL - y, 0, y - (r + 1) * CELL)));
  }));
  return best;
}
export function mapError(poses: Point[]) {
  const d = poses.flatMap(([x, y], k) => SCANS[k]!.map(([dx, dy]) => wallDistance(x + dx, y + dy)));
  return d.reduce((a, b) => a + b, 0) / d.length;
}
export const endError = (poses: Point[]) => Math.hypot(poses.at(-1)![0] - TRUTH[poses.length - 1]![0], poses.at(-1)![1] - TRUTH[poses.length - 1]![1]);
export function plausible([i, j]: Point, gate = 80) {
  const p = deadReckon();
  return Math.hypot(p[i]![0] - p[j]![0], p[i]![1] - p[j]![1]) <= gate;
}

/** 'D' drives 5 poses, 'T' offers the true matches so far, 'F' offers the false one, 'O' optimises. */
export function replay(history: string, gate: boolean) {
  let upto = 0, solved: Point[] | null = null;
  let offered: Point[] = [], rejected = 0;
  const offer = (c: Point) => {
    if (c[1] > upto || offered.some((o) => o[0] === c[0] && o[1] === c[1])) return;
    if (gate && !plausible(c)) rejected++;
    else offered.push(c);
  };
  for (const a of history) {
    if (a === 'D') { upto = Math.min(LAST, upto + 5); solved = null; }
    if (a === 'T') TRUE_CLOSURES.forEach(offer);
    if (a === 'F') offer(FALSE_CLOSURE);
    if (a === 'O') solved = optimise(offered, 10, upto);
  }
  return { upto, closures: offered, rejected, solved, poses: solved ?? deadReckon(upto) };
}
