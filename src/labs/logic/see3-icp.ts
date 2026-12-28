/** Iterative closest point on a flat outline. tests/unit/see3-icp.test.ts compares it with lesson-code/point-clouds/03_icp2d.py. */
export type Point = [number, number];
export type Shape = 'ell' | 'wall';

export const OUTLINES = {
  ell: [[0, 0], [8, 0], [8, 2], [2, 2], [2, 5], [0, 5], [0, 0]] as Point[],
  wall: [[0, 0], [10, 0]] as Point[],
  piece: [[2, 0], [8, 0]] as Point[], // the part of the wall the new scan sees
};

/** Points every `step` cm along the lines that join the corners. */
export function sample(corners: Point[], offset: number, step = 0.5): Point[] {
  const points: Point[] = [];
  for (let k = 0; k + 1 < corners.length; k++) {
    const [ax, ay] = corners[k]!, [bx, by] = corners[k + 1]!;
    const length = Math.hypot(bx - ax, by - ay);
    const count = Math.ceil((length - 1e-9 - offset) / step);
    for (let i = 0; i < count; i++) {
      const d = offset + i * step;
      points.push([ax + ((bx - ax) * d) / length, ay + ((by - ay) * d) / length]);
    }
  }
  return points;
}

const mean = (p: Point[]): Point => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const turned = ([x, y]: Point, deg: number): Point => {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  return [c * x - s * y, s * x + c * y];
};
export const nearest = (p: Point, others: Point[]) => {
  let best = 0, d = Infinity;
  for (let i = 0; i < others.length; i++) {
    const e = (p[0] - others[i]![0]) ** 2 + (p[1] - others[i]![1]) ** 2;
    if (e < d) { d = e; best = i; }
  }
  return { index: best, squared: d };
};

/** The turn (degrees) and shift that put the points p closest to their partners q. */
export function bestFit(p: Point[], q: Point[]) {
  const pc = mean(p), qc = mean(q);
  let cross = 0, dot = 0;
  p.forEach((a, i) => {
    const ax = a[0] - pc[0], ay = a[1] - pc[1], bx = q[i]![0] - qc[0], by = q[i]![1] - qc[1];
    cross += ax * by - ay * bx;
    dot += ax * bx + ay * by;
  });
  const angle = (Math.atan2(cross, dot) * 180) / Math.PI;
  const r = turned(pc, angle);
  return { angle, shift: [qc[0] - r[0], qc[1] - r[1]] as Point };
}

export interface State { shape: Shape; old: Point[]; points: Point[]; middle: Point; total: number; steps: number; gap: number; settled: boolean }

export const gapOf = (points: Point[], old: Point[]) => Math.sqrt(points.reduce((s, p) => s + nearest(p, old).squared, 0) / points.length);

export function begin(shape: Shape, start: number): State {
  const old = sample(shape === 'wall' ? OUTLINES.wall : OUTLINES.ell, 0, 0.1);
  const truth = sample(shape === 'wall' ? OUTLINES.piece : OUTLINES.ell, 0.25);
  const middle = mean(truth);
  const points = truth.map(([x, y]): Point => {
    const r = turned([x - middle[0], y - middle[1]], start);
    return [r[0] + middle[0] + 1.5, r[1] + middle[1] - 1];
  });
  return { shape, old, points, middle, total: start, steps: 0, gap: gapOf(points, old), settled: false };
}

export function step(s: State): State {
  if (s.settled) return s;
  const partner = s.points.map((p) => s.old[nearest(p, s.old).index]!);
  const { angle, shift } = bestFit(s.points, partner);
  const points = s.points.map((p): Point => { const r = turned(p, angle); return [r[0] + shift[0], r[1] + shift[1]]; });
  const gap = gapOf(points, s.old);
  const settled = s.steps > 0 && s.gap - gap < 1e-6;
  return { ...s, points, total: s.total + angle, steps: s.steps + 1, gap, settled };
}

export function run(s: State, limit = 60): State {
  while (!s.settled && s.steps < limit) s = step(s);
  return s;
}

/** How far the answer is from the truth: angle in degrees, and the middle of the scan in cm. */
export function wrong(s: State) {
  const c = mean(s.points);
  return { angle: ((((s.total + 180) % 360) + 360) % 360) - 180, position: Math.hypot(c[0] - s.middle[0], c[1] - s.middle[1]) };
}
