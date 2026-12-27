/** A flat joint whose command link dies. Matches lesson-code/saturation-safety/04_watchdog.py. */
const INERTIA = 0.02, FRICTION = 0.05, DT = 0.0005;
export const LINK_DIES = 0.2;

/** timeout in seconds; 0 means no watchdog. */
export function cablePull(timeout: number, seconds = 1.2, held = 0.3) {
  const every = 20, dies = Math.round(LINK_DIES / DT);
  const trace: { t: number; angle: number; speed: number; tripped: boolean }[] = [];
  let angle = 0, speed = 0, command = 0, last = 0, tripped = false;
  for (let step = 0; step < Math.round(seconds / DT); step++) {
    const now = step * DT;
    if (step % every === 0 && step < dies) { command = held; last = now; }
    if (timeout > 0 && now - last > timeout) tripped = true;
    const torque = tripped ? -speed : command;
    speed += ((torque - FRICTION * speed) / INERTIA) * DT;
    angle += speed * DT;
    trace.push({ t: now + DT, angle, speed, tripped });
  }
  return trace;
}

/** Degrees travelled after the link was lost. */
export function travelAfterLoss(trace: { angle: number }[]) {
  return ((trace.at(-1)!.angle - trace[Math.round(LINK_DIES / DT) - 1]!.angle) * 180) / Math.PI;
}
