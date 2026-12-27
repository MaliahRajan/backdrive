/** Torque needed to move a geared joint from outside. Matches lesson-code/backdrivability. */
export interface Actuator { Kt: number; R: number; J: number; friction: number; b: number; N: number; eta: number; drag: number }

export const WIDE: Actuator = { Kt: 0.12, R: 0.4, J: 1.2e-4, friction: 0.02, b: 2e-4, N: 6, eta: 0.95, drag: 0.03 };
export const SMALL: Actuator = { Kt: 0.015, R: 3, J: 1.5e-6, friction: 0.001, b: 2e-6, N: 200, eta: 0.7, drag: 0.1 };

/** Efficiency when the output drives the motor. Zero or less means locked. */
export const backward = (eta: number) => 2 - 1 / eta;

/** The push torque at the output, split into its causes. Infinite when the gears are locked. */
export function push(a: Actuator, speed: number, accel = 0, shorted = false) {
  const back = backward(a.eta);
  const at = (motorSide: number) => (back > 1e-9 ? motorSide / back : Infinity);
  const friction = at(a.N * a.friction) + a.drag;
  const damping = speed === 0 ? 0 : at(a.N ** 2 * (a.b + (shorted ? a.Kt ** 2 / a.R : 0)) * speed);
  const inertia = accel === 0 ? 0 : at(a.N ** 2 * a.J * accel);
  return { friction, damping, inertia, total: friction + damping + inertia };
}
