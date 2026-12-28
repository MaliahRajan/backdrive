/** A round robot drives past a chair leg; matches lesson-code/collision-checking/03_motion.py. Lengths in cm. */
export const ROBOT = 15, LEG = 3, LEG_X = 150, LEG_Y = 60, END = 300;

export interface Motion { y: number; step: number; pad: boolean }
export function samples(step: number) {
  const xs: number[] = [];
  for (let x = 0; x < END; x += step) xs.push(x);
  return [...xs, END];
}
/** Does the checker call any sampled pose a hit? Doubled lengths keep the sums in whole numbers. */
export function reportsHit({ y, step, pad }: Motion) {
  const reach = 2 * (ROBOT + LEG) + (pad ? step : 0);
  return samples(step).some((x) => (2 * (x - LEG_X)) ** 2 + (2 * (y - LEG_Y)) ** 2 <= reach * reach);
}
/** What the whole drive really does. */
export const reallyHits = ({ y }: { y: number }) => Math.abs(y - LEG_Y) <= ROBOT + LEG;
