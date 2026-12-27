/** LQR for the control-module joint. Matches lesson-code/lqr. */
import { ARM, INERTIA } from './control';

export type Gain = [number, number];
export const LQR_DT = 0.01;

/** x_next = Ad x + Bd u, with x = [angle error, speed] and torque held for one period. */
export function discreteModel(inertia = INERTIA, dt = LQR_DT) {
  const a = ARM.friction / inertia;
  const decay = Math.exp(-a * dt);
  return {
    ad: [1, (1 - decay) / a, 0, decay] as const,
    bd: [(dt - (1 - decay) / a) / (a * inertia), (1 - decay) / (a * inertia)] as const,
  };
}

/** Riccati steps backwards until the gain stops changing. Weights follow Bryson's rule. */
export function lqrGain(maxAngle = 0.1, maxSpeed = 2, maxTorque = 1): Gain {
  const { ad: [, a12, , a22], bd: [b1, b2] } = discreteModel();
  const q1 = 1 / maxAngle ** 2, q2 = 1 / maxSpeed ** 2, r = 1 / maxTorque ** 2;
  let p11 = q1, p12 = 0, p22 = q2, k1 = 0, k2 = 0;
  for (let n = 0; n < 100_000; n++) {
    const v1 = p11 * b1 + p12 * b2, v2 = p12 * b1 + p22 * b2; // P Bd
    const s = r + b1 * v1 + b2 * v2;
    const next1 = v1 / s;
    const next2 = (v1 * a12 + v2 * a22) / s;
    // P = Q + Ad' P Ad - (Ad' P Bd) K
    const w1 = v1, w2 = a12 * v1 + a22 * v2;
    const n11 = q1 + p11 - w1 * next1;
    const n12 = p11 * a12 + p12 * a22 - w1 * next2;
    const n22 = q2 + a12 * a12 * p11 + 2 * a12 * a22 * p12 + a22 * a22 * p22 - w2 * next2;
    const change = Math.max(Math.abs(next1 - k1), Math.abs(next2 - k2));
    [p11, p12, p22, k1, k2] = [n11, n12, n22, next1, next2];
    if (change < 1e-10) break;
  }
  return [k1, k2];
}

export interface LqrRun { start?: number; seconds?: number; inertia?: number; limit?: number; period?: number; gravity?: boolean }

/** Run u = -K x on the joint with half-millisecond physics. */
export function runGain([k1, k2]: Gain, { start = -0.5, seconds = 4, inertia = INERTIA, limit = Infinity, period = LQR_DT, gravity = false }: LqrRun = {}) {
  const dt = 0.0005;
  const every = Math.round(period / dt);
  const trace: { t: number; error: number; torque: number }[] = [];
  let error = start, speed = 0, torque = 0;
  for (let step = 0; step < Math.round(seconds / dt); step++) {
    if (step % every === 0) torque = Math.max(-limit, Math.min(limit, -(k1 * error + k2 * speed)));
    const load = gravity ? -ARM.mass * ARM.g * ARM.length * Math.cos(error) : 0;
    speed += ((torque - ARM.friction * speed + load) / inertia) * dt;
    error += speed * dt;
    trace.push({ t: (step + 1) * dt, error, torque });
  }
  return trace;
}
