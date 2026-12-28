/** The two-link arm of lesson-code/equations-of-motion/_arm2.py. tests/unit/eom.test.ts checks it. */
export const L1 = 0.2, L2 = 0.15;
const M1 = 0.3, M2 = 0.2, C1 = L1 / 2, C2 = L2 / 2, G = 9.81;
const I1 = (M1 * L1 ** 2) / 12, I2 = (M2 * L2 ** 2) / 12;
export type Pair = [number, number];

export function massMatrix(q2: number): [Pair, Pair] {
  const c = Math.cos(q2);
  const m11 = I1 + M1 * C1 ** 2 + I2 + M2 * (L1 ** 2 + C2 ** 2 + 2 * L1 * C2 * c);
  const m12 = I2 + M2 * (C2 ** 2 + L1 * C2 * c);
  return [[m11, m12], [m12, I2 + M2 * C2 ** 2]];
}
export function velocityTorque(q2: number, w1: number, w2: number): Pair {
  const h = M2 * L1 * C2 * Math.sin(q2);
  return [-h * (2 * w1 * w2 + w2 ** 2), h * w1 ** 2];
}
export function gravityTorque(q1: number, q2: number): Pair {
  const elbow = M2 * G * C2 * Math.cos(q1 + q2);
  return [(M1 * C1 + M2 * L1) * G * Math.cos(q1) + elbow, elbow];
}
export const massTorque = (q2: number, a: Pair): Pair => {
  const M = massMatrix(q2);
  return [M[0][0] * a[0] + M[0][1] * a[1], M[1][0] * a[0] + M[1][1] * a[1]];
};

/** Settings of the lab: angles in degrees, speeds in rad/s, accelerations in rad/s². */
export interface Move { q1: number; q2: number; w1: number; w2: number; a1: number; a2: number; gravity: boolean; model: 'full' | 'shortcut' }

const rad = (d: number) => (d * Math.PI) / 180;

/** The torques the chosen model sends, their parts, and the accelerations the real arm then has. */
export function move(s: Move) {
  const q1 = rad(s.q1), q2 = rad(s.q2), M = massMatrix(q2);
  const g: Pair = s.gravity ? gravityTorque(q1, q2) : [0, 0];
  const v = velocityTorque(q2, s.w1, s.w2);
  const mass = massTorque(q2, [s.a1, s.a2]);
  const full = s.model === 'full';
  const tau: Pair = full
    ? [mass[0] + v[0] + g[0], mass[1] + v[1] + g[1]]
    : [M[0][0] * s.a1 + g[0], M[1][1] * s.a2 + g[1]];
  const r: Pair = [tau[0] - v[0] - g[0], tau[1] - v[1] - g[1]];
  const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const got: Pair = [(M[1][1] * r[0] - M[0][1] * r[1]) / det, (M[0][0] * r[1] - M[1][0] * r[0]) / det];
  return { mass, velocity: v, gravity: g, tau, got };
}
