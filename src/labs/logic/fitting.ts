/** The sums behind the fit- labs. tests/unit/fitting.test.ts checks them against lesson-code/. */
export const L1 = 20, L2 = 15; // cm
const rad = (deg: number) => (deg * Math.PI) / 180;

export const hand = (t1: number, t2: number) => ({
  x: L1 * Math.cos(rad(t1)) + L2 * Math.cos(rad(t1 + t2)),
  y: L1 * Math.sin(rad(t1)) + L2 * Math.sin(rad(t1 + t2)),
});
/** Centimetres of hand movement per radian of each joint. */
export function jacobian(t1: number, t2: number): [[number, number], [number, number]] {
  const a = rad(t1), b = rad(t1 + t2);
  return [[-L1 * Math.sin(a) - L2 * Math.sin(b), -L2 * Math.sin(b)], [L1 * Math.cos(a) + L2 * Math.cos(b), L2 * Math.cos(b)]];
}
/** The straight-line guess J × step, and where the hand really goes. Angles and steps in degrees. */
export function nudge(t1: number, t2: number, d1: number, d2: number) {
  const J = jacobian(t1, t2), from = hand(t1, t2), to = hand(t1 + d1, t2 + d2);
  const guess = { x: J[0][0] * rad(d1) + J[0][1] * rad(d2), y: J[1][0] * rad(d1) + J[1][1] * rad(d2) };
  const real = { x: to.x - from.x, y: to.y - from.y };
  return { guess, real, miss: Math.hypot(guess.x - real.x, guess.y - real.y) };
}

/** Distance-sensor readings, in units of 10 cm, against distance measured from 30 cm. */
export const U = [-2, -1, 0, 1, 2];
export const GOOD = [1.21, 2.18, 3.25, 4.19, 5.22];
export const readings = (outlier: boolean) => (outlier ? [...GOOD.slice(0, 4), 2] : GOOD);
export const misses = (a: number, c: number, y: number[]) => U.map((u, i) => a * u + c - y[i]!);
export const cost = (a: number, c: number, y: number[]) => misses(a, c, y).reduce((s, m) => s + m * m, 0);
export function downhill(a: number, c: number, rate: number, y: number[]) {
  const m = misses(a, c, y);
  return { a: a - rate * m.reduce((s, v, i) => s + 2 * v * U[i]!, 0), c: c - rate * m.reduce((s, v) => s + 2 * v, 0) };
}
export function best(y: number[]) {
  const a = U.reduce((s, u, i) => s + u * y[i]!, 0) / U.reduce((s, u) => s + u * u, 0);
  return { a, c: y.reduce((s, v) => s + v, 0) / y.length };
}
