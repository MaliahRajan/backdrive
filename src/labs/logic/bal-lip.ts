/** The biped as a point mass on a weightless leg, seen from the side. tests/unit/bal.test.ts checks it against lesson-code/inverted-pendulum. */
export const H = 0.278;
export const W = Math.sqrt(9.81 / H);
export const HALF_FOOT = 0.07;
/** The LQR gains of 03_lqr.py: p = KX x + KV v. */
export const KX = 3.296, KV = 0.531;
export const STEP_TIME = 0.2;

export type Strategy = 'none' | 'ankle' | 'step';

export function move(x: number, v: number, p: number, t: number): [number, number] {
  const c = Math.cosh(W * t), s = Math.sinh(W * t);
  return [p + (x - p) * c + (v / W) * s, (x - p) * W * s + v * c];
}
export const capture = (x: number, v: number) => x + v / W;
export const clip = (p: number, centre = 0) => Math.min(Math.max(p, centre - HALF_FOOT), centre + HALF_FOOT);

export interface Sample { t: number; x: number; p: number; xi: number; ankle: number }

/** Push the standing robot to speed `push` (m/s). `step` is how far ahead the new foot lands, in metres. */
export function run(push: number, strategy: Strategy, step: number, seconds = 1.5) {
  const dt = 0.01;
  let x = 0, v = push, fallen = false;
  const trace: Sample[] = [];
  for (let i = 0; i <= Math.round(seconds / dt); i++) {
    const landed = strategy === 'step' && i >= Math.round(STEP_TIME / dt);
    const ankle = landed ? step : 0;
    const p = strategy === 'none' ? 0 : clip(ankle + KX * (x - ankle) + KV * v, ankle);
    trace.push({ t: i * dt, x, p, xi: capture(x, v), ankle });
    if (Math.abs(x - ankle) > 0.2) { fallen = true; break; }
    [x, v] = move(x, v, p, dt);
  }
  const last = trace[trace.length - 1]!;
  return { trace, fallen: fallen || Math.abs(last.xi - last.ankle) > HALF_FOOT };
}
