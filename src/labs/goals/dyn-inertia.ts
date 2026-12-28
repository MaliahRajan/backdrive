import { pointInertia, timeToTurn } from '../logic/dyn-inertia';
import { timedAngle } from '../logic/dyn-inertia';

/** The present load and, if there was one, the load of the swing before. Mass in kg, r in cm. */
export interface Swing { mass: number; r: number; prevMass: number | null; prevR: number | null; ran: boolean }

export const tasks = [
  { id: 'double', task: 'Swing, then change only the distance so that the next swing takes exactly twice as long (the time with no braking).' },
  { id: 'same', task: 'Make two swings in a row that take the same time, the second with a block at least 4 times heavier or lighter than the first.' },
  { id: 'short', task: 'Break the timed program: with 1 kg or less, make it turn 30° or less instead of 90°.' },
];

export function met(s: Swing): string[] {
  if (!s.ran) return [];
  const J = pointInertia(s.mass, s.r);
  let double = false, same = false;
  if (s.prevMass !== null && s.prevR !== null) {
    const ratio = timeToTurn(J) / timeToTurn(pointInertia(s.prevMass, s.prevR));
    double = s.mass === s.prevMass && Math.abs(ratio - 2) < 1e-9;
    same = Math.abs(ratio - 1) < 1e-9 && Math.max(s.mass, s.prevMass) / Math.min(s.mass, s.prevMass) >= 4 - 1e-9;
  }
  return [double && 'double', same && 'same', s.mass <= 1 && timedAngle(J) <= 30 + 1e-9 && 'short'].filter(Boolean) as string[];
}
