/** Matching one row of a stereo pair. tests/unit/vis.test.ts checks the arithmetic against lesson-code/stereo-depth. */

export const N = 80, MAX_D = 16;
export const FB = 12; // focal length in pixels times baseline in metres
export const WALL_D = 6, BOX_D = 12;
export type Surface = 'speckled wall' | 'plain wall' | 'near box' | 'striped wall';

export const surface = (x: number): Surface => (x < 18 ? 'speckled wall' : x < 34 ? 'plain wall' : x < 50 ? 'near box' : x < 64 ? 'speckled wall' : 'striped wall');

function rng(seed: number) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

function rows() {
  const rand = rng(11), speck = () => 40 + Math.floor(rand() * 180);
  const left = Array.from({ length: N }, (_, x) => {
    const s = surface(x);
    return s === 'plain wall' ? 120 : s === 'striped wall' ? (x % 4 < 2 ? 60 : 200) : speck();
  });
  const right = Array.from({ length: N }, speck);
  // The wall first, then the box on top, because the box is nearer.
  for (let x = 0; x < N; x++) if (surface(x) !== 'near box' && x >= WALL_D) right[x - WALL_D] = left[x]!;
  for (let x = 0; x < N; x++) if (surface(x) === 'near box') right[x - BOX_D] = left[x]!;
  return { left, right: right.map((v) => v + Math.floor(rand() * 5) - 2) };
}
export const { left, right } = rows();

/** Sum of absolute differences for each shift d, with a window of 2 × half + 1 pixels. */
export function costs(a: number[], b: number[], x: number, half: number, maxD = MAX_D) {
  return Array.from({ length: maxD }, (_, d) => {
    let sum = 0;
    for (let i = -half; i <= half; i++) sum += Math.abs(a[x + i]! - b[x - d + i]!);
    return sum;
  });
}

export function search(x: number, half: number) {
  const c = costs(left, right, x, half);
  const best = c.indexOf(Math.min(...c));
  const near = c.map((v, d) => [v, d] as const).filter(([v]) => v <= c[best]! + 4 * (2 * half + 1)).map(([, d]) => d);
  return { costs: c, best, near, depth: FB / best };
}

/** True when every pixel of the window lies on one kind of surface. */
export const within = (x: number, half: number, s: Surface) => Array.from({ length: 2 * half + 1 }, (_, i) => surface(x - half + i)).every((t) => t === s);
