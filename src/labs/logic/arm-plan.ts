/** A two-link arm, a table and a post. Mirrors lesson-code/arm-motion-planning/_scene.py. */
export type Q = [number, number];
export const L1 = 0.2, L2 = 0.15, REACH = 0.02;
export const POST: Q = [0.1, 0.29];
export const START: Q = [15, 30], GOAL_A: Q = [82, 105], GOAL_B: Q = [166, -105];

const rad = (d: number) => (d * Math.PI) / 180;
export function points([q1, q2]: Q): [Q, Q, Q] {
  const a = rad(q1), b = rad(q1 + q2);
  const elbow: Q = [L1 * Math.cos(a), L1 * Math.sin(a)];
  return [[0, 0], elbow, [elbow[0] + L2 * Math.cos(b), elbow[1] + L2 * Math.sin(b)]];
}
function toSegment(p: Q, a: Q, b: Q) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
export function hit(q: Q): boolean {
  const [s, e, h] = points(q);
  if (e[1] < 0 || h[1] < 0) return true;
  return toSegment(POST, s, e) <= REACH || toSegment(POST, e, h) <= REACH;
}
export function firstHit(a: Q, b: Q, step: number): Q | null {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / step));
  for (let i = 0; i <= n; i++) {
    const q: Q = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    if (hit(q)) return q;
  }
  return null;
}
export interface Move { goal: 'a' | 'b'; via: boolean; v1: number; v2: number; step: number }
export const stops = (m: Move): Q[] => [START, ...(m.via ? [[m.v1, m.v2] as Q] : []), m.goal === 'a' ? GOAL_A : GOAL_B];
/** The first colliding pose the check finds on any leg, or null. */
export function check(m: Move, step = m.step): Q | null {
  const list = stops(m);
  for (let i = 1; i < list.length; i++) {
    const found = firstHit(list[i - 1]!, list[i]!, step);
    if (found) return found;
  }
  return null;
}
/** A very fine check stands in for the truth. */
export const reallyHits = (m: Move) => check(m, 0.25) !== null;
