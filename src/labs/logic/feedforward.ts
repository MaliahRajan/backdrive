/** Feedforward plus feedback along a planned move. Matches lesson-code/feedforward. */
import { ARM } from './control';

export const START = -Math.PI / 2, END = 0;
export type Mode = 'feedback' | 'gravity' | 'full' | 'open';

export function plan(t: number, move = 1) {
  const s = Math.min(Math.max(t / move, 0), 1);
  const d = END - START;
  return {
    angle: START + d * (10 * s ** 3 - 15 * s ** 4 + 6 * s ** 5),
    speed: (d / move) * (30 * s ** 2 - 60 * s ** 3 + 30 * s ** 4),
    accel: (d / move ** 2) * (60 * s - 180 * s ** 2 + 120 * s ** 3),
  };
}

export function parts({ angle, speed, accel }: ReturnType<typeof plan>, mass = ARM.mass) {
  return {
    inertia: mass * ARM.length ** 2 * accel,
    friction: ARM.friction * speed,
    gravity: mass * ARM.g * ARM.length * Math.cos(angle),
  };
}

export interface Run { mode?: Mode; modelMass?: number; trueMass?: number; kp?: number; kd?: number; move?: number; seconds?: number; period?: number; lead?: number; limit?: number }

export function track({ mode = 'full', modelMass = 0.5, trueMass = 0.5, kp = 5, kd = 0.5, move = 1, seconds = 2, period = 0, lead = 0, limit = Infinity }: Run = {}) {
  const dt = 0.0005;
  const inertia = trueMass * ARM.length ** 2;
  const every = Math.max(1, Math.round(period / dt));
  const trace: { t: number; goal: number; angle: number; torque: number }[] = [];
  let angle = START, speed = 0, torque = 0;
  for (let step = 0; step < Math.round(seconds / dt); step++) {
    const t = step * dt;
    if (step % every === 0) {
      const now = plan(t, move);
      const p = parts(plan(t + lead, move), modelMass);
      const ff = mode === 'feedback' ? 0 : mode === 'gravity' ? p.gravity : p.inertia + p.friction + p.gravity;
      const fb = mode === 'open' ? 0 : kp * (now.angle - angle) + kd * (now.speed - speed);
      torque = Math.max(-limit, Math.min(limit, ff + fb));
    }
    const gravity = trueMass * ARM.g * ARM.length * Math.cos(angle);
    speed += ((torque - ARM.friction * speed - gravity) / inertia) * dt;
    angle += speed * dt;
    trace.push({ t: t + dt, goal: plan(t + dt, move).angle, angle, torque });
  }
  return trace;
}

/** Largest and final gap between plan and arm, in degrees. */
export function errors(trace: { goal: number; angle: number }[]) {
  const gaps = trace.map((p) => (Math.abs(p.goal - p.angle) * 180) / Math.PI);
  return { worst: Math.max(...gaps), final: gaps.at(-1)! };
}
