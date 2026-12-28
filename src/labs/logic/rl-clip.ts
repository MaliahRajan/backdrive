/** One batch of tries reused many times. Mirrors lesson-code/ppo/02_reuse.py. */
export const BEST = 1.5, WIDTH = 0.5, COUNT = 16;
export interface Reuse { clip: number; passes: number; rate: number; seed: number }

export const reward = (a: number) => Math.exp(-((a - BEST) ** 2) / (2 * WIDTH ** 2));

/** Average reward of a bell-shaped policy, worked out exactly. */
export function trueScore(mean: number, spread: number) {
  const v = WIDTH ** 2 + spread ** 2;
  return (WIDTH / Math.sqrt(v)) * Math.exp(-((mean - BEST) ** 2) / (2 * v));
}

export function batch(seed: number) {
  let state = seed * 7919;
  const chance = () => (state = (state * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 3; i++) chance();
  return Array.from({ length: COUNT }, () => {
    const u = chance(), v = chance();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  });
}

export function update({ clip, passes, rate, seed }: Reuse) {
  const actions = batch(seed);
  const rewards = actions.map(reward);
  const meanR = rewards.reduce((a, b) => a + b, 0) / COUNT;
  const sd = Math.sqrt(rewards.reduce((a, r) => a + (r - meanR) ** 2, 0) / COUNT);
  const adv = rewards.map((r) => (r - meanR) / (sd + 1e-8));
  let mean = 0, logSpread = 0;
  for (let k = 0; k < passes; k++) {
    const spread = Math.exp(logSpread);
    let gMean = 0, gSpread = 0;
    for (let i = 0; i < COUNT; i++) {
      const a = actions[i]!, A = adv[i]!, z = (a - mean) / spread;
      const ratio = Math.exp(-logSpread - 0.5 * z * z + 0.5 * a * a);
      if (clip && ((A > 0 && ratio > 1 + clip) || (A < 0 && ratio < 1 - clip))) continue;
      gMean += (A * ratio * z) / spread;
      gSpread += A * ratio * (z * z - 1);
    }
    mean += (rate * gMean) / COUNT;
    logSpread = Math.max(logSpread + (rate * gSpread) / COUNT, Math.log(0.02));
  }
  const spread = Math.exp(logSpread);
  return { actions, adv, mean, spread, score: trueScore(mean, spread) };
}
