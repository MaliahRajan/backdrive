/** The small models behind the Robot basics labs. tests/unit/basics.test.ts checks them against lesson-code/. */

export interface Wall { speed: number; stopAt: number; stuck: boolean; wall?: number; step?: number }
/** A robot drives at a wall and reads its distance every `step` seconds. Returns each gap it passed through, in cm. */
export function drive({ speed, stopAt, stuck, wall = 100, step = 0.5 }: Wall) {
  const gaps = [wall];
  let gap = wall;
  while (gap > 0 && (stuck ? wall : gap) > stopAt) {
    gap = Math.max(0, gap - speed * step);
    gaps.push(gap);
  }
  return { gaps, gap, crashed: gap === 0 };
}

export interface Timing { speed: number; period: number; delay: number; stopAt?: number; wall?: number }
/** Gap left in cm when readings are `period` seconds apart and the motors stop `delay` seconds after the deciding one. */
export function stopGap({ speed, period, delay, stopAt = 30, wall = 100 }: Timing) {
  const step = speed * period;
  const seen = wall - Math.ceil((wall - stopAt) / step - 1e-9) * step;
  return Math.max(0, seen - speed * delay);
}

export interface Arm { mass: number; length: number; angle: number }
/** Torque in N·m to hold `mass` kg at `length` m, the arm `angle` degrees from level. */
export const armTorque = ({ mass, length, angle }: Arm) => mass * 9.81 * length * Math.cos((angle * Math.PI) / 180);
export const ARM_LIMIT = 1;

export interface Sim { steps: number; acceleration: number; seconds?: number }
/** Semi-implicit Euler from rest. Returns [time, position] after each step. */
export function speedUp({ steps, acceleration, seconds = 2 }: Sim) {
  const dt = seconds / steps;
  let speed = 0, x = 0;
  const path: [number, number][] = [[0, 0]];
  for (let i = 1; i <= steps; i++) {
    speed += acceleration * dt;
    x += speed * dt;
    path.push([i * dt, x]);
  }
  return path;
}
/** Error at the end, in cm, against the exact distance. */
export const simError = (s: Sim) => (speedUp(s).at(-1)![1] - 0.5 * s.acceleration * (s.seconds ?? 2) ** 2) * 100;

export const CHAIN = ['battery', 'switch', 'regulator', 'computer', 'driver', 'motor', 'wheel'] as const;
/** Is the signal good just after part `point`? A loose fault only shows while the wires are wiggled. */
export const probe = (point: number, broken: number, loose: boolean, wiggling: boolean) => point < broken || (loose && !wiggling);
/** Tests one halving search takes to find the part at `broken`. */
export function halvingTests(broken: number) {
  let low = 0, high = CHAIN.length - 1, tests = 0;
  while (low < high) {
    const middle = (low + high) >> 1;
    tests++;
    if (probe(middle, broken, false, false)) low = middle + 1;
    else high = middle;
  }
  return tests;
}
