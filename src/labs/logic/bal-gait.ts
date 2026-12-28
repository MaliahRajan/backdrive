/** Gait timing for four legs seen from above, in cm. tests/unit/bal.test.ts checks it against lesson-code/gaits. */
export const LEGS = ['LF', 'RF', 'LH', 'RH'] as const;
export type Leg = (typeof LEGS)[number];
const HOME: Record<Leg, [number, number]> = { LF: [15, 10], RF: [15, -10], LH: [-15, 10], RH: [-15, -10] };
export const SWEEP = 8;
export type Offsets = Record<Leg, number>;
type Point = [number, number];

export const phase = (leg: Leg, t: number, off: Offsets) => (((t - off[leg]) % 1) + 1) % 1;
export const down = (leg: Leg, t: number, off: Offsets, duty: number) => phase(leg, t, off) < duty;

export function foot(leg: Leg, t: number, off: Offsets, duty: number): Point {
  const p = phase(leg, t, off), [hx, hy] = HOME[leg];
  return [p < duty ? hx + SWEEP / 2 - (SWEEP * p) / duty : hx - SWEEP / 2 + (SWEEP * (p - duty)) / (1 - duty), hy];
}

export function hull(points: Point[]): Point[] {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (seq: Point[]) => {
    const out: Point[] = [];
    for (const c of seq) {
      while (out.length > 1) {
        const a = out[out.length - 2]!, b = out[out.length - 1]!;
        if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(c);
    }
    return out.slice(0, -1);
  };
  return [...half(pts), ...half([...pts].reverse())];
}

/** Distance from the middle of the body to the edge of the support. Negative is outside. */
export function margin(points: Point[]) {
  if (!points.length) return -99;
  const c = hull(points);
  if (c.length < 3) {
    const [ax, ay] = c[0] ?? points[0]!, [bx, by] = c[c.length - 1] ?? points[0]!;
    const dx = bx - ax, dy = by - ay;
    const k = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    return -Math.hypot(ax + k * dx, ay + k * dy);
  }
  return Math.min(...c.map(([ax, ay], i) => {
    const [bx, by] = c[(i + 1) % c.length]!;
    return ((bx - ax) * -ay - (by - ay) * -ax) / Math.hypot(bx - ax, by - ay);
  }));
}

export const stanceFeet = (t: number, off: Offsets, duty: number) => LEGS.filter((k) => down(k, t, off, duty)).map((k) => foot(k, t, off, duty));

export function survey(off: Offsets, duty: number, n = 400) {
  let fewest = 4, worst = Infinity;
  for (let i = 0; i < n; i++) {
    const feet = stanceFeet((i + 0.5) / n, off, duty);
    fewest = Math.min(fewest, feet.length);
    worst = Math.min(worst, margin(feet));
  }
  return { fewest, worst };
}
/** Body speed in cm/s when a foot sweeps SWEEP cm during each stance. */
export const speed = (duty: number, period: number) => SWEEP / (duty * period);
