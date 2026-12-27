/** PI control of the joint from the control lessons. Matches lesson-code/integral. */
const INERTIA = 0.02, FRICTION = 0.05, GRAVITY = 0.981, DT = 0.0005;

export type AntiWindup = 'none' | 'clamp' | 'freeze';
export interface Setup {
  kp: number; ki: number; seconds: number;
  /** Most torque the motor gives, N·m. */
  limit?: number;
  /** Seconds the arm is held at `block` (radians) before it is let go. */
  held?: number; block?: number;
  mode?: AntiWindup; clamp?: number;
}

export function simulate({ kp, ki, seconds, limit = Infinity, held = 0, block = 0, mode = 'none', clamp = 1.2 }: Setup) {
  const trace: { t: number; angle: number; iTorque: number }[] = [];
  let angle = held > 0 ? block : 0, speed = 0, iTorque = 0;
  for (let step = 0; step < Math.round(seconds / DT); step++) {
    const t = step * DT;
    const error = -angle;
    let next = iTorque + ki * error * DT;
    if (mode === 'clamp') next = Math.max(-clamp, Math.min(clamp, next));
    const wanted = kp * error + next;
    const torque = Math.max(-limit, Math.min(limit, wanted));
    if (!(mode === 'freeze' && wanted !== torque && error * wanted > 0)) iTorque = next;
    if (t >= held) {
      speed += ((torque - GRAVITY * Math.cos(angle) - FRICTION * speed) / INERTIA) * DT;
      angle += speed * DT;
    }
    trace.push({ t: t + DT, angle, iTorque });
  }
  return trace;
}

/** Largest Ki that stays stable for small movements about level: Kp·b/J. */
export const kiLimit = (kp: number) => (kp * FRICTION) / INERTIA;
