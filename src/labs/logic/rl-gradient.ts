/** Learning which of three grasps to use. Mirrors lesson-code/policy-gradients/03_grasps.py. */
export const WORKS = [0.3, 0.5, 0.8];
export interface Grasps { step: number; baseline: boolean; extra: number; tries: number }

export function softmax(h: number[]) {
  const top = Math.max(...h);
  const e = h.map((x) => Math.exp(x - top));
  const total = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / total);
}

/** The three chances one learner ends with. */
export function learn({ step, baseline, extra, tries }: Grasps, seed: number) {
  let state = seed * 7919;
  const chance = () => (state = (state * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 10; i++) chance();
  const h = [0, 0, 0];
  let average = 0;
  for (let t = 1; t <= tries; t++) {
    const p = softmax(h);
    let u = chance(), a = 0;
    while (a < 2 && u >= p[a]!) u -= p[a++]!;
    const reward = (chance() < WORKS[a]! ? 1 : 0) + extra;
    average += (reward - average) / t;
    const surprise = reward - (baseline ? average : 0);
    for (let i = 0; i < 3; i++) h[i]! += step * surprise * ((i === a ? 1 : 0) - p[i]!);
  }
  return softmax(h);
}

/** Ten learners with seeds 1 to 10: how many are over 90% sure of the best grasp, and of a worse one. */
export function ten(s: Grasps) {
  const ends = Array.from({ length: 10 }, (_, i) => learn(s, i + 1));
  return { ends, good: ends.filter((p) => p[2]! > 0.9).length, bad: ends.filter((p) => Math.max(p[0]!, p[1]!) > 0.9).length };
}
