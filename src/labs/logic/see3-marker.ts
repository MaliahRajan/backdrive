/** Distance and tilt of a square marker from four corners. tests/unit/see3-marker.test.ts compares it with lesson-code/fiducial-markers/03_search.py. */
export const F = 600, BELIEVED = 0.1;
const SIGNS = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;
type Pair = [number, number];

/** Where the four corners of a square of this side land, in pixels from the centre. */
export function corners(Z: number, tilt: number, side: number): Pair[] {
  const a = (tilt * Math.PI) / 180;
  return SIGNS.map(([sx, sy]): Pair => {
    const x = (sx * side) / 2, y = (sy * side) / 2, depth = Z + x * Math.sin(a);
    return [(F * x * Math.cos(a)) / depth, (F * y) / depth];
  });
}

/** Eight made-up corner errors between -1 and 1, different for each picture. */
export function jitter(picture: number): Pair[] {
  let seed = 100 + picture;
  const v = Array.from({ length: 12 }, () => { seed = (seed * 48271) % 2147483647; return (2 * seed) / 2147483647 - 1; });
  return [0, 1, 2, 3].map((i) => [v[4 + 2 * i]!, v[5 + 2 * i]!]);
}

export function error(seen: Pair[], Z: number, tilt: number): number {
  const d = corners(Z, tilt, BELIEVED).map((p, i): Pair => [p[0] - seen[i]![0], p[1] - seen[i]![1]]);
  const mx = d.reduce((s, p) => s + p[0], 0) / 4, my = d.reduce((s, p) => s + p[1], 0) / 4; // a sideways shift costs nothing
  return Math.sqrt(d.reduce((s, p) => s + (p[0] - mx) ** 2 + (p[1] - my) ** 2, 0) / 4);
}

export interface Fit { Z: number; error: number; tilt: number }
export function bestDistance(seen: Pair[], tilt: number): Fit {
  let low = 0.05, high = 8;
  for (let i = 0; i < 60; i++) {
    const third = (high - low) / 3;
    if (error(seen, low + third, tilt) < error(seen, high - third, tilt)) high -= third; else low += third;
  }
  return { Z: low, error: error(seen, low, tilt), tilt };
}

export interface Setup { z: number; tilt: number; noise: number; picture: number; printed: number }
export const picture = ({ z, tilt, noise, picture, printed }: Setup) =>
  corners(z, tilt, printed / 1000).map((p, i): Pair => { const j = jitter(picture)[i]!; return [p[0] + noise * j[0], p[1] + noise * j[1]]; });

/** The dips of the error over all tilts, best first. */
export function solve(s: Setup): Fit[] {
  const seen = picture(s);
  const tries = Array.from({ length: 151 }, (_, i) => bestDistance(seen, i - 75));
  return tries.filter((t, i) => i > 0 && i < 150 && t.error <= tries[i - 1]!.error && t.error < tries[i + 1]!.error)
    .sort((a, b) => a.error - b.error);
}
