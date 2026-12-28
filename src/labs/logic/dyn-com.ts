/** A biped of point masses seen from the front. Lengths in cm, mass in kg. tests/unit/dyn.test.ts checks it against lesson-code/. */
export type Feet = 'both' | 'left' | 'right';
/** Outer and inner edges of what touches the floor, for each way of standing. */
export const SUPPORT: Record<Feet, [number, number]> = { both: [-14, 14], left: [-14, -6], right: [6, 14] };

/** Sideways position of the centre of mass. `box` kg is held `reach` cm to the side of the torso. */
export function comX(torso: number, box: number, reach: number) {
  const parts: [number, number][] = [[3, torso], [1, (torso - 15) / 2], [1, (torso + 15) / 2], [0.25, -10], [0.25, 10], [box, torso + reach]];
  return parts.reduce((s, [m, x]) => s + m * x, 0) / parts.reduce((s, [m]) => s + m, 0);
}
/** Distance to the nearer edge of the support. Negative means the robot tips. */
export function margin(x: number, feet: Feet) {
  const [low, high] = SUPPORT[feet];
  return Math.min(x - low, high - x);
}
