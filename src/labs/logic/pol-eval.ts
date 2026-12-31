/** Success counts and their uncertainty. Mirrors lesson-code/policy-evaluation/_eval.py. */
export function wilson(k: number, n: number, z = 1.96): [number, number] {
  const centre = (k + (z * z) / 2) / (n + z * z);
  const half = (z / (n + z * z)) * Math.sqrt((k * (n - k)) / n + (z * z) / 4);
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
}

export type Pair = 'same' | 'close' | 'apart';
/** The true success rates of policy A and policy B, which a real experiment never tells you. */
export const RATES: Record<Pair, [number, number]> = { same: [0.7, 0.7], close: [0.65, 0.8], apart: [0.5, 0.85] };

/** A small seeded random number generator, so that each press gives a new but repeatable run. */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Every trial of A, then every trial of B, in order: true is a success. */
export function outcomes(pair: Pair, n: number, run: number): [boolean[], boolean[]] {
  const next = random(1000 * n + 17 * run + { same: 1, close: 2, apart: 3 }[pair]);
  return RATES[pair].map((p) => Array.from({ length: n }, () => next() < p)) as [boolean[], boolean[]];
}
export function trials(pair: Pair, n: number, run: number): [number, number] {
  return outcomes(pair, n, run).map((list) => list.filter(Boolean).length) as [number, number];
}
