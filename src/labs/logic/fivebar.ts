/** The five-bar robot. tests/unit/mov.test.ts checks it against lesson-code/parallel-robots/. */
export const D = 0.1, A = 0.17, B = 0.18, K = 20, PUSH = 5;
export interface P { x: number; y: number }
const rad = (d: number) => (d * Math.PI) / 180;
const MOTORS = [-D / 2, D / 2];

export const elbows = (q1: number, q2: number) =>
  [q1, q2].map((q, i) => ({ x: MOTORS[i]! + A * Math.cos(rad(q)), y: A * Math.sin(rad(q)) }));

/** The hand for two motor angles in degrees, on the side the lab is assembled on. Null if the links cannot meet. */
export function hand(q1: number, q2: number): P | null {
  const [e1, e2] = elbows(q1, q2) as [P, P];
  const dx = e2.x - e1.x, dy = e2.y - e1.y, gap = Math.hypot(dx, dy);
  if (gap > 2 * B + 1e-9 || gap < 1e-9) return null;
  const h = Math.sqrt(Math.max(0, B * B - (gap / 2) ** 2)) / gap;
  return { x: (e1.x + e2.x) / 2 - dy * h, y: (e1.y + e2.y) / 2 + dx * h };
}

/** Largest movement of the hand, in mm, for a 5 N push with each motor acting as a spring. */
export function give(q1: number, q2: number) {
  const p = hand(q1, q2);
  if (!p) return null;
  const rows = elbows(q1, q2).map((e, i) => {
    const q = rad([q1, q2][i]!);
    const u = { x: (p.x - e.x) / B, y: (p.y - e.y) / B };
    return { u, turn: u.x * -A * Math.sin(q) + u.y * A * Math.cos(q) };
  });
  const [r, s] = rows as [(typeof rows)[0], (typeof rows)[0]];
  const det = r.u.x * s.u.y - r.u.y * s.u.x;
  if (Math.abs(det) < 1e-9) return Infinity;
  const a = (s.u.y * r.turn) / det, b = (-r.u.y * s.turn) / det;
  const c = (-s.u.x * r.turn) / det, d = (r.u.x * s.turn) / det;
  const m = a * a + b * b, n = a * c + b * d, o = c * c + d * d;
  const largest = (m + o) / 2 + Math.hypot((m - o) / 2, n);
  return (1000 * PUSH * largest) / K;
}
