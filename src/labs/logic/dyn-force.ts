/** The shelf on two supports used by the Force and torque lab. tests/unit/dyn.test.ts checks it against lesson-code/. */
export const G = 9.81;
/** Support positions, the shelf's own mass and where its weight acts. Lengths in cm, mass in kg. */
export const SHELF = { a: 10, b: 70, mass: 2, middle: 50 };

/** Upward force in newtons that each support must give for a `load` kg mass at `x` cm. Negative means it would have to pull. */
export function supports(load: number, x: number) {
  const { a, b, mass, middle } = SHELF;
  let left = (G * (mass * (b - middle) + load * (b - x))) / (b - a);
  if (Math.abs(left) < 1e-9) left = 0;
  const right = G * (mass + load) - left;
  return { left, right, tips: left < 0 || right < 0 };
}
