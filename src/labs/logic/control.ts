/** The joint from the control lessons: a weight on a rod, driven by torque. Matches lesson-code/proportional. */
export const ARM = { mass: 0.5, length: 0.2, g: 9.81, friction: 0.05 };
export const INERTIA = ARM.mass * ARM.length ** 2;

export interface Setup { kp: number; target: number; seconds: number; friction?: number; gravity?: boolean; period?: number; limit?: number }

export function simulate({ kp, target, seconds, friction = ARM.friction, gravity = false, period = 0, limit = Infinity }: Setup) {
  const dt = 0.0005;
  const every = Math.max(1, Math.round(period / dt));
  const trace: { t: number; angle: number }[] = [];
  let angle = 0, speed = 0, torque = 0;
  for (let step = 0; step < Math.round(seconds / dt); step++) {
    if (step % every === 0) torque = Math.max(-limit, Math.min(limit, kp * (target - angle)));
    const load = gravity ? -ARM.mass * ARM.g * ARM.length * Math.cos(angle) : 0;
    speed += ((torque - friction * speed + load) / INERTIA) * dt;
    angle += speed * dt;
    trace.push({ t: (step + 1) * dt, angle });
  }
  return trace;
}

export const overshoot = (trace: { angle: number }[], target: number) =>
  Math.max(0, (Math.max(...trace.map((p) => p.angle)) - target) / target);
export const dampingRatio = (kp: number, friction: number) => friction / (2 * Math.sqrt(kp * INERTIA));
