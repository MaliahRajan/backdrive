/** A cable across one hinge. tests/unit/asm.test.ts checks this against lesson-code/wiring-harness/. */
export interface Route { h: number; a: number; b: number; length: number }
export const LOOP_LIMIT = 30; // mm of bulge before the loop catches on things, in this model

/** Straight distance in mm between the two cable ties with the joint at `angle` degrees. */
export function span({ h, a, b }: Route, angle: number) {
  const t = (angle * Math.PI) / 180;
  return Math.hypot(b * Math.cos(t) - h * Math.sin(t) + a, b * Math.sin(t) + h * Math.cos(t) - h);
}
/** How far a cable of `length` bows out from a gap of `gap`, if it forms an arc of a circle. */
export function bulge(gap: number, length: number) {
  if (gap >= length) return 0;
  let low = 1e-9, high = Math.PI;
  for (let i = 0; i < 60; i++) {
    const half = (low + high) / 2;
    if (Math.sin(half) / half > gap / length) low = half;
    else high = half;
  }
  return (length / (2 * low)) * (1 - Math.cos(low));
}
/** Sweep from -90 to 90 degrees. */
export function sweep(r: Route) {
  const gaps = Array.from({ length: 37 }, (_, i) => span(r, -90 + i * 5));
  const widest = Math.max(...gaps), narrowest = Math.min(...gaps);
  return { widest, narrowest, loop: bulge(narrowest, r.length), tight: widest > r.length + 1e-9 };
}
