/** The sums behind the dot-and-cross, matrix, 3D rotation and quaternion labs.
 *  tests/unit/m3-maths.test.ts checks them against lesson-code/. */
export type V3 = [number, number, number];
export type M3 = [V3, V3, V3];
export type Q = [w: number, x: number, y: number, z: number];
export type Axis = 'x' | 'y' | 'z' | 'd';

const rad = (deg: number) => (deg * Math.PI) / 180;
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3) => Math.hypot(...a);
/** Angle between two vectors in degrees, or null when one of them has no direction. */
export function between(a: V3, b: V3): number | null {
  const n = norm(a) * norm(b);
  return n < 1e-12 ? null : (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / n))) * 180) / Math.PI;
}

/** The torque lab: a link from the shoulder towards (0.8, 0.6), pushed at d centimetres along it. */
export interface Push { fx: number; fy: number; d: number }
export function push({ fx, fy, d }: Push) {
  const r: V3 = [(0.8 * d) / 100, (0.6 * d) / 100, 0];
  const f: V3 = [fx, fy, 0];
  return { r, f, size: norm(f), dot: dot(r, f), torque: cross(r, f)[2], angle: between(r, f) };
}

/** A 2 by 2 matrix [a b; c d] times a point. */
export interface M2 { a: number; b: number; c: number; d: number }
export const apply = (m: M2, [x, y]: [number, number]): [number, number] => [m.a * x + m.b * y, m.c * x + m.d * y];
export const det = (m: M2) => m.a * m.d - m.b * m.c;
/** The letter F the matrix lab moves about, as a closed outline. */
export const F: [number, number][] = [[0, 0], [0.4, 0], [0.4, 0.8], [1, 0.8], [1, 1.2], [0.4, 1.2], [0.4, 1.6], [1.2, 1.6], [1.2, 2], [0, 2]];
export const SLANT: M2 = { a: 1, b: 1, c: 0, d: 1 };

export const AXES: Record<Axis, V3> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], d: [1, 1, 1] };
/** The quaternion for a turn of `deg` about an axis (any length but zero). */
export function qAxis(axis: V3, deg: number): Q {
  const n = norm(axis), c = Math.cos(rad(deg) / 2), s = Math.sin(rad(deg) / 2) / n;
  return [c, s * axis[0], s * axis[1], s * axis[2]];
}
/** a then-after b: the turn b happens first when both are about fixed axes. */
export function qMul(a: Q, b: Q): Q {
  const [w1, x1, y1, z1] = a, [w2, x2, y2, z2] = b;
  return [
    w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
    w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
    w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
    w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2,
  ];
}
export const qDot = (a: Q, b: Q) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
export function qMatrix([w, x, y, z]: Q): M3 {
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
    [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
    [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
  ];
}
/** Roll about fixed x, then pitch about fixed y, then yaw about fixed z. */
export const qRpy = (roll: number, pitch: number, yaw: number): Q => qMul(qAxis(AXES.z, yaw), qMul(qAxis(AXES.y, pitch), qAxis(AXES.x, roll)));
export const matVec = (m: M3, v: V3): V3 => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
/** The angle of the single turn that takes orientation a to orientation b, in degrees. */
export const apart = (a: Q, b: Q) => (2 * Math.acos(Math.min(1, Math.abs(qDot(a, b)))) * 180) / Math.PI;

/** Two turns in a row. `own` means the second is about the part's own, already turned, axis. */
export interface Turns { axis1: Axis; a1: number; axis2: Axis; a2: number; frame: 'fixed' | 'own' }
export function turns({ axis1, a1, axis2, a2, frame }: Turns) {
  const p = qAxis(AXES[axis1], a1), q = qAxis(AXES[axis2], a2);
  const first = frame === 'fixed' ? qMul(q, p) : qMul(p, q);
  const swapped = frame === 'fixed' ? qMul(p, q) : qMul(q, p);
  return { q: first, swapped, gap: apart(first, swapped) };
}

export interface Pose { mode: 'rpy' | 'axis'; roll: number; pitch: number; yaw: number; axis: Axis; angle: number }
export const qPose = (s: Pose): Q => (s.mode === 'rpy' ? qRpy(s.roll, s.pitch, s.yaw) : qAxis(AXES[s.axis], s.angle));
/** A pose as a short string, so the lab can remember the one before. */
export const code = (s: Pose) => (s.mode === 'rpy' ? `rpy:${s.roll},${s.pitch},${s.yaw}` : `axis:${s.axis},${s.angle}`);
export function decode(text: string): Pose | null {
  const [mode, rest] = text.split(':');
  if (!rest) return null;
  const v = rest.split(',');
  const zero: Pose = { mode: 'rpy', roll: 0, pitch: 0, yaw: 0, axis: 'z', angle: 0 };
  return mode === 'rpy' ? { ...zero, roll: Number(v[0]), pitch: Number(v[1]), yaw: Number(v[2]) } : { ...zero, mode: 'axis', axis: v[0] as Axis, angle: Number(v[1]) };
}
