/** One action number denoised from the demonstrations. Mirrors lesson-code/diffusion-policies/_diff.py. */
export const T = 100;
export const signalShare = (t: number) => {
  const f = (u: number) => Math.cos(((u / T + 0.008) / 1.008) * (Math.PI / 2)) ** 2;
  return Math.max(f(t) / f(0), 1e-4);
};
/** Ten demonstrated actions, `left` of them on the left. */
export const demos = (left: number) => Array.from({ length: 10 }, (_, i) => (i < left ? -1 : 1) + (-0.1 + (0.2 * i) / 9));

export function denoise(x: number, data: number[], t: number) {
  const s = signalShare(t);
  const score = data.map((d) => -((x - Math.sqrt(s) * d) ** 2) / (2 * (1 - s)));
  const top = Math.max(...score);
  const share = score.map((v) => Math.exp(v - top));
  return share.reduce((a, w, i) => a + w * data[i]!, 0) / share.reduce((a, w) => a + w, 0);
}

/** The same twenty starting numbers as the lesson's program (NumPy seed 1). */
export const NOISE = [0.345584, 0.821618, 0.330437, -1.303157, 0.905356, 0.446375, -0.536953, 0.581118, 0.364572, 0.294132,
  0.028422, 0.546713, -0.736454, -0.16291, -0.482119, 0.598846, 0.039722, -0.292457, -0.781908, -0.257192];

/** Every stage of one sample, the first being the noise. */
export function stages(noise: number, data: number[], steps: number) {
  const level = (i: number) => Math.round((T * (steps - i)) / steps);
  let x = noise;
  const out = [x];
  for (let i = 0; i < steps; i++) {
    const t = level(i), after = level(i + 1), s = signalShare(t);
    const clean = denoise(x, data, t);
    const guess = (x - Math.sqrt(s) * clean) / Math.sqrt(1 - s);
    const a = signalShare(after);
    x = after > 0 ? Math.sqrt(a) * clean + Math.sqrt(1 - a) * guess : clean;
    out.push(x);
  }
  return out;
}

export interface Draw { left: number; steps: number; run: boolean }
export function result({ left, steps }: Draw) {
  const paths = NOISE.map((n) => stages(n, demos(left), steps));
  const ends = paths.map((p) => p[p.length - 1]!);
  return {
    paths,
    left: ends.filter((a) => a <= -0.5).length,
    post: ends.filter((a) => Math.abs(a) < 0.5).length,
    right: ends.filter((a) => a >= 0.5).length,
  };
}
