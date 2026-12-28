/** A leg following a reference motion. Mirrors lesson-code/motion-imitation/01_reference.py and 02_reward.py. */
export const THIGH = 0.2, SHIN = 0.2;
export type Method = 'angles' | 'foot' | 'still';
export interface Follow { method: Method; shin: number; lag: number; kAngle: number; kFoot: number }

export function referenceFoot(phase: number): [number, number] {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.6) return [0.08 - (0.16 * p) / 0.6, -0.32];
  const s = (p - 0.6) / 0.4;
  return [-0.08 + 0.16 * s, -0.32 + 0.06 * Math.sin(Math.PI * s)];
}

export function solve([x, y]: [number, number], shin = SHIN): [number, number] {
  const c = (x * x + y * y - THIGH ** 2 - shin ** 2) / (2 * THIGH * shin);
  const knee = -Math.acos(Math.max(-1, Math.min(1, c)));
  return [Math.atan2(x, -y) - Math.atan2(shin * Math.sin(knee), THIGH + shin * Math.cos(knee)), knee];
}

export const foot = ([hip, knee]: [number, number], shin = SHIN): [number, number] =>
  [THIGH * Math.sin(hip) + shin * Math.sin(hip + knee), -THIGH * Math.cos(hip) - shin * Math.cos(hip + knee)];

export function pose(f: Follow, phase: number): [number, number] {
  if (f.method === 'still') return solve([0, -0.32], f.shin);
  return solve(referenceFoot(phase - f.lag), f.method === 'foot' ? f.shin : SHIN);
}

export function score(f: Follow, count = 50) {
  let angles = 0, feet = 0, worst = 0;
  for (let i = 0; i < count; i++) {
    const want = referenceFoot(i / count);
    const [wantHip, wantKnee] = solve(want);
    const q = pose(f, i / count);
    const [x, y] = foot(q, f.shin);
    const miss = Math.hypot(x - want[0], y - want[1]);
    angles += Math.exp(-f.kAngle * ((q[0] - wantHip) ** 2 + (q[1] - wantKnee) ** 2));
    feet += Math.exp(-f.kFoot * miss ** 2);
    worst = Math.max(worst, miss);
  }
  angles /= count;
  feet /= count;
  return { angles, feet, total: (0.65 * angles + 0.15 * feet) / 0.8, worst: worst * 100 };
}
