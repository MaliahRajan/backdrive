/** The little two layer network of the neural networks lab. tests/unit/net.test.ts checks it against lesson-code/. */
export interface Bend { b1: number; b2: number; v1: number; v2: number; bend: boolean; job: 'one' | 'and'; tested: boolean }

export const CASES: [number, number][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
export const wanted = (job: Bend['job'], [a, b]: [number, number]) => (job === 'one' ? a !== b : a === 1 && b === 1);

/** Both hidden neurons add the two inputs; s is that total. */
export function score(s: number, { b1, b2, v1, v2, bend }: Bend) {
  const f = (z: number) => (bend ? Math.max(0, z) : z);
  return v1 * f(s + b1) + v2 * f(s + b2);
}

export function answers(n: Bend) {
  return CASES.map((c) => {
    const s = c[0] + c[1];
    const y = score(s, n);
    return { c, h: [s + n.b1, s + n.b2].map((z) => (n.bend ? Math.max(0, z) : z)) as [number, number], y, yes: y > 0.5, right: y > 0.5 === wanted(n.job, c) };
  });
}
export const allRight = (n: Bend) => answers(n).every((a) => a.right);
