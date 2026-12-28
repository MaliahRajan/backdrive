/** Fitting a focal length and one distortion number by hand. tests/unit/vis.test.ts checks this against lesson-code/calibration. */

export const TRUE_F = 500, TRUE_K1 = -0.25;
export const CX = 320, CY = 240;

/** Radial distortion of a point given as (X/Z, Y/Z). */
export function distort(x: number, y: number, k1: number, k2 = 0): [number, number] {
  const r2 = x * x + y * y, s = 1 + k1 * r2 + k2 * r2 * r2;
  return [x * s, y * s];
}

export const pixel = (x: number, y: number, f: number, k1: number): [number, number] => {
  const [a, b] = distort(x, y, k1);
  return [f * a + CX, f * b + CY];
};

export type Dots = 'middle' | 'all';
const grid = (xs: number[], ys: number[]) => ys.flatMap((y) => xs.map((x): [number, number] => [x, y]));
export const KNOWN: Record<Dots, [number, number][]> = {
  middle: grid([-0.12, 0, 0.12], [-0.12, 0, 0.12]),
  all: grid([-0.6, -0.3, 0, 0.3, 0.6], [-0.45, -0.2, 0, 0.2, 0.45]),
};

export interface Guess { f: number; k1: number; dots: Dots }

/** Root mean square distance, in pixels, between where the dots were seen and where the guess puts them. */
export function miss({ f, k1, dots }: Guess) {
  const d = KNOWN[dots].map(([x, y]) => {
    const [u, v] = pixel(x, y, TRUE_F, TRUE_K1), [a, b] = pixel(x, y, f, k1);
    return (u - a) ** 2 + (v - b) ** 2;
  });
  return Math.sqrt(d.reduce((s, q) => s + q, 0) / d.length);
}
