/** Pick and place model. tests/unit/pick.test.ts checks it against lesson-code/pick-place/. */
export const L1 = 0.2, L2 = 0.15, HANG = 0.08;
export const BOX_WIDTH = 40, FINGER = 5, GAP_TO_NEIGHBOUR = 18; // mm

/** Shoulder and elbow angles (radians, elbow up) that put the grasp point at (x, y) metres. */
export function joints(x: number, y: number): [number, number] {
  const wy = y + HANG;
  const t2 = -Math.acos((x * x + wy * wy - L1 * L1 - L2 * L2) / (2 * L1 * L2));
  return [Math.atan2(wy, x) - Math.atan2(L2 * Math.sin(t2), L1 + L2 * Math.cos(t2)), t2];
}
export const graspPoint = (t1: number, t2: number): [number, number] => [L1 * Math.cos(t1) + L2 * Math.cos(t1 + t2), L1 * Math.sin(t1) + L2 * Math.sin(t1 + t2) - HANG];

export interface Settings { error: number; opening: number; squeeze: number; accel: number; box: boolean; checks: boolean }
export type Outcome = 'placed' | 'hit the neighbour' | 'finger hit the box' | 'missed, noticed' | 'lost, noticed' | 'reported done, box not moved';

export const leastSqueeze = (accel: number) => (0.2 * (9.81 + accel)) / (2 * 0.6);

export function cycle({ error, opening, squeeze, accel, box, checks }: Settings): { log: string[]; result: Outcome } {
  const clearance = (opening - BOX_WIDTH) / 2;
  const log = ['APPROACH', 'DESCEND'];
  const stop = (result: Outcome) => ({ log: checks ? [...log, 'FAULT'] : log, result });
  if (clearance + FINGER + error > GAP_TO_NEIGHBOUR) return stop('hit the neighbour');
  if (box && Math.abs(error) > clearance) return stop('finger hit the box');
  log.push('CLOSE');
  if (checks && !box) return stop('missed, noticed');
  log.push('LIFT');
  const holding = box && squeeze >= leastSqueeze(accel) - 1e-9;
  if (checks && !holding) return stop('lost, noticed');
  log.push('CARRY', 'PLACE', 'OPEN', 'RETREAT', 'DONE');
  return { log, result: holding ? 'placed' : 'reported done, box not moved' };
}
