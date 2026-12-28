/** Four-bar linkage geometry for the linkages lab. tests/unit/linkages.test.ts checks it against lesson-code/linkages. */
export interface Bars { a: number; b: number; c: number; d: number }
export interface Pose { ax: number; ay: number; bx: number; by: number; rocker: number; mu: number }

/** Crank a, coupler b, rocker c, ground d. Null when the bars cannot close at this crank angle (degrees). */
export function solve({ a, b, c, d }: Bars, deg: number): Pose | null {
  const t = (deg * Math.PI) / 180;
  const ax = a * Math.cos(t), ay = a * Math.sin(t);
  const gap = Math.hypot(d - ax, ay);
  if (gap > b + c + 1e-9 || gap < Math.abs(b - c) - 1e-9) return null;
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const bend = gap < 1e-9 ? 0 : Math.acos(clamp((b * b + gap * gap - c * c) / (2 * b * gap)));
  const aim = Math.atan2(-ay, d - ax) + bend;
  const bx = ax + b * Math.cos(aim), by = ay + b * Math.sin(aim);
  const mu = (Math.acos(clamp((b * b + c * c - gap * gap) / (2 * b * c))) * 180) / Math.PI;
  return { ax, ay, bx, by, rocker: (Math.atan2(by, bx - d) * 180) / Math.PI, mu: Math.min(mu, 180 - mu) };
}

export interface Turn { full: boolean; stuckAt: number | null; swing: number; worst: number }
/** Turns the crank from 0 in one-degree steps and records how far the rocker moves. */
export function turn(bars: Bars): Turn {
  let low = 0, high = 0, last: number | null = null, total = 0, worst = 90;
  for (let deg = 0; deg <= 360; deg++) {
    const p = solve(bars, deg);
    if (!p) return { full: false, stuckAt: deg, swing: high - low, worst: 0 };
    if (last !== null) total += ((((p.rocker - last + 180) % 360) + 360) % 360) - 180;
    last = p.rocker;
    low = Math.min(low, total);
    high = Math.max(high, total);
    worst = Math.min(worst, p.mu);
  }
  return { full: true, stuckAt: null, swing: high - low, worst };
}

/** Distance of a slider from the crank pivot, for crank r and rod l (l > r). */
export const slider = (r: number, l: number, deg: number) => {
  const t = (deg * Math.PI) / 180;
  return r * Math.cos(t) + Math.sqrt(l * l - (r * Math.sin(t)) ** 2);
};
