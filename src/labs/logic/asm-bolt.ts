/** A clamped joint held by friction. tests/unit/asm.test.ts checks this against lesson-code/mechanical-assembly/. */
export const K = 0.2; // tightening factor, a rule of thumb
export const MU = 0.3; // friction between the parts, chosen
export const STRENGTH = 40; // MPa the printed plastic can stand under a screw head, chosen
export const RADIUS = 0.008; // m from the joint axis to each screw
export const ARM = 0.1; // m from the axis to the load
const D = 3, HOLE = 3.4, HEAD = 5.5, WASHER = 7; // mm, for an M3 screw

export interface Bolted { screws: number; torque: number; washer: boolean; mass: number }
/** Clamping force of one screw tightened with `torque` N·m. */
export const preload = (torque: number) => torque / (K * (D / 1000));
/** Pressure under the head or washer in MPa (N per mm²). */
export const pressure = (torque: number, washer: boolean) => preload(torque) / ((Math.PI / 4) * ((washer ? WASHER : HEAD) ** 2 - HOLE ** 2));
export function joint({ screws, torque, washer, mass }: Bolted) {
  const load = mass * 9.81 * ARM;
  const holds = MU * screws * preload(torque) * RADIUS;
  const stress = pressure(torque, washer);
  return { load, holds, stress, slips: holds < load, crushed: stress > STRENGTH };
}
