/** Open and closed loop on the control lessons' joint, lying flat. Matches lesson-code/feedback. */
import { ARM, INERTIA } from './control';

export const PUSH = 0.1;
export const TARGET = Math.PI / 6;
export const CORRECT = 0.5;
const DT = 0.0005;

/** The push and brake times (in steps) that move the believed joint exactly to the target. */
export function plan() {
  let low = 0, high = 2, pushTime = 0, t = 0;
  for (let i = 0; i < 40; i++) {
    pushTime = (low + high) / 2;
    let angle = 0, speed = 0;
    t = 0;
    while (t < pushTime || speed > 0) {
      const torque = t < pushTime ? PUSH : -PUSH;
      speed += ((torque - ARM.friction * speed) / INERTIA) * DT;
      angle += speed * DT;
      t += DT;
    }
    if (angle < TARGET) low = pushTime;
    else high = pushTime;
  }
  return { push: Math.round(pushTime / DT), brake: Math.round((t - pushTime) / DT) };
}

export interface Run { closed: boolean; friction?: number; inertia?: number; nudge?: number; tug?: number; start?: number; offset?: number; sign?: 1 | -1; seconds?: number }

/** Joint angle in radians every step. A reversed loop stops at a hard stop of half a turn. */
export function run({ closed, friction = ARM.friction, inertia = INERTIA, nudge = 0, tug = 0, start = 0, offset = 0, sign = 1, seconds = 8 }: Run) {
  const { push, brake } = plan();
  const trace: number[] = [];
  let angle = start, speed = 0;
  for (let step = 0; step < Math.round(seconds / DT); step++) {
    const torque = closed ? sign * CORRECT * (TARGET - (angle + offset)) : step < push ? PUSH : step < push + brake ? -PUSH : 0;
    const outside = tug + (step >= 2000 && step < 2200 ? nudge : 0);
    speed += ((torque + outside - friction * speed) / inertia) * DT;
    angle += speed * DT;
    if (sign === -1 && Math.abs(angle) >= Math.PI) { angle = Math.sign(angle) * Math.PI; speed = 0; }
    trace.push(angle);
  }
  return trace;
}
