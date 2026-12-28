/** The sums behind the kinematics labs: joint counting, one Denavit-Hartenberg row, hand velocity and
 *  numerical inverse kinematics. tests/unit/kin-arm.test.ts checks them against lesson-code/. */
import { forward, L1, L2 } from './arm';

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/* ---------- joints and degrees of freedom ---------- */

export type Kind = 'none' | 'turn' | 'slide' | 'across';
export const LINK = 10;
/** The travel of each kind of joint: degrees for a turn, centimetres for the sliding ones. */
export const TRAVEL: Record<Exclude<Kind, 'none'>, [number, number]> = { turn: [-150, 150], slide: [0, 10], across: [-8, 8] };
export const fitted = (slots: Kind[]) => slots.filter((k): k is Exclude<Kind, 'none'> => k !== 'none');

/** Where the joints are, ending with the hand. Turns are in radians here, slides in centimetres. */
export function chainHand(joints: Kind[], q: number[]) {
  let x = 0, y = 0, heading = 0;
  const spots = [{ x, y }];
  joints.forEach((kind, i) => {
    const v = q[i]!;
    let along = LINK, across = 0;
    if (kind === 'turn') heading += v;
    else if (kind === 'slide') along += v;
    else across = v;
    x += along * Math.cos(heading) - across * Math.sin(heading);
    y += along * Math.sin(heading) + across * Math.cos(heading);
    spots.push({ x, y });
  });
  return { spots, x, y, heading };
}

/** How many of the columns point in independent directions. */
export function rank(rows: number[][]): number {
  const m = rows.map((r) => [...r]);
  let r = 0;
  for (let c = 0; c < (m[0]?.length ?? 0) && r < m.length; c++) {
    let p = r;
    for (let i = r + 1; i < m.length; i++) if (Math.abs(m[i]![c]!) > Math.abs(m[p]![c]!)) p = i;
    if (Math.abs(m[p]![c]!) < 1e-4) continue;
    [m[r], m[p]] = [m[p]!, m[r]!];
    for (let i = r + 1; i < m.length; i++) {
      const k = m[i]![c]! / m[r]![c]!;
      for (let j = c; j < m[i]!.length; j++) m[i]![j]! -= k * m[r]![j]!;
    }
    r++;
  }
  return r;
}

/** Freedoms of the hand at an ordinary pose: of its position, and of position with direction. */
export function handFreedoms(slots: Kind[]) {
  const joints = fitted(slots);
  if (!joints.length) return { motors: 0, position: 0, pose: 0 };
  const q = [0.5, 0.04, 0.03].slice(0, joints.length);
  const h = 1e-6;
  const columns = joints.map((_, i) => {
    const up = chainHand(joints, q.map((v, j) => (j === i ? v + h : v)));
    const down = chainHand(joints, q.map((v, j) => (j === i ? v - h : v)));
    return [(up.x - down.x) / (2 * h), (up.y - down.y) / (2 * h), (up.heading - down.heading) / (2 * h)];
  });
  const rows = [0, 1, 2].map((r) => columns.map((c) => c[r]!));
  return { motors: joints.length, position: rank(rows.slice(0, 2)), pose: rank(rows) };
}

/** Hand positions with every joint tried at several places along its travel. */
export function sweep(slots: Kind[]) {
  const joints = fitted(slots);
  let poses: number[][] = [[]];
  for (const kind of joints) {
    const [lo, hi] = TRAVEL[kind];
    const n = kind === 'turn' ? 24 : 9;
    const values = Array.from({ length: n + 1 }, (_, i) => lo + ((hi - lo) * i) / n);
    poses = poses.flatMap((p) => values.map((v) => [...p, kind === 'turn' ? rad(v) : v]));
  }
  return poses.map((q) => chainHand(joints, q));
}

/* ---------- one row of a Denavit-Hartenberg table ---------- */

export interface Row { alpha: number; a: number; d: number; theta: number }
/** The frame this row makes, seen from the one before: its three axes and its origin. */
export function dhFrame({ alpha, a, d, theta }: Row) {
  const ca = Math.cos(rad(alpha)), sa = Math.sin(rad(alpha));
  const ct = Math.cos(rad(theta)), st = Math.sin(rad(theta));
  return {
    x: [ct, st * ca, st * sa],
    y: [-st, ct * ca, ct * sa],
    z: [0, -sa, ca],
    p: [a, -sa * d, ca * d],
  };
}
export type Frame = ReturnType<typeof dhFrame>;
/** How far apart two frames are: between origins, and the worst angle between matching axes in degrees. */
export function frameMiss(m: Frame, n: Frame) {
  const gap = Math.hypot(...m.p.map((v, i) => v - n.p[i]!));
  const angle = Math.max(...(['x', 'y', 'z'] as const).map((k) =>
    deg(Math.acos(Math.min(1, Math.max(-1, m[k].reduce((s, v, i) => s + v * n[k][i]!, 0)))))));
  return { gap, angle };
}

/* ---------- hand velocity of the two-link arm ---------- */

/** Angles in degrees and speeds in degrees each second. The answer is in centimetres each second.
 *  `first` is the part due to the shoulder and `second` the part due to the elbow. */
export function handVelocity(t1: number, t2: number, w1: number, w2: number) {
  const { elbow, hand } = forward(t1, t2);
  const first = { x: -hand.y * rad(w1), y: hand.x * rad(w1) };
  const second = { x: -(hand.y - elbow.y) * rad(w2), y: (hand.x - elbow.x) * rad(w2) };
  return { first, second, total: { x: first.x + second.x, y: first.y + second.y } };
}

/* ---------- numerical inverse kinematics ---------- */

export type Method = 'plain' | 'damped';
/** The damping length, in centimetres. */
export const LAMBDA = 10;
const wrap = (r: number) => Math.atan2(Math.sin(r), Math.cos(r));

/** One step from angles q (radians) towards (x, y) in centimetres. Null if the plain method cannot solve. */
export function ikStep(q: [number, number], x: number, y: number, method: Method): [number, number] | null {
  const s1 = Math.sin(q[0]), c1 = Math.cos(q[0]), s12 = Math.sin(q[0] + q[1]), c12 = Math.cos(q[0] + q[1]);
  const a = -L1 * s1 - L2 * s12, b = -L2 * s12, c = L1 * c1 + L2 * c12, d = L2 * c12;
  const ex = x - (L1 * c1 + L2 * c12), ey = y - (L1 * s1 + L2 * s12);
  if (method === 'plain') {
    const det = a * d - b * c;
    if (Math.abs(det) < 1e-9) return null;
    return [(d * ex - b * ey) / det, (a * ey - c * ex) / det];
  }
  // Jᵀ (J Jᵀ + λ²)⁻¹ miss
  const m = a * a + b * b + LAMBDA ** 2, n = a * c + b * d, p = c * c + d * d + LAMBDA ** 2;
  const det = m * p - n * n;
  const u = (p * ex - n * ey) / det, v = (m * ey - n * ex) / det;
  return [a * u + c * v, b * u + d * v];
}

export interface Ask { x: number; y: number; t1: number; t2: number; method: Method }
/** Take up to `steps` steps. Stops early once the miss is under 0.1 mm. */
export function ikRun({ x, y, t1, t2, method }: Ask, steps: number) {
  let q: [number, number] = [rad(t1), rad(t2)];
  const miss = () => { const { hand } = forward(deg(q[0]), deg(q[1])); return Math.hypot(x - hand.x, y - hand.y); };
  const trail = [forward(t1, t2).hand];
  let first = 0, taken = 0, stuck = false;
  while (taken < steps && miss() >= 0.01) {
    const change = ikStep(q, x, y, method);
    if (!change) { stuck = true; break; }
    if (taken === 0) first = deg(Math.max(Math.abs(change[0]), Math.abs(change[1])));
    q = [wrap(q[0] + change[0]), wrap(q[1] + change[1])];
    taken++;
    trail.push(forward(deg(q[0]), deg(q[1])).hand);
  }
  return { t1: deg(q[0]), t2: deg(q[1]), miss: miss(), first, taken, stuck, trail };
}
