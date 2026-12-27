import { angleFor } from '../logic/steppers-servos';

export const tasks = [
  { id: 'aim', task: 'On a servo whose 0° is at 900 µs, point the horn at 45°.' },
  { id: 'same', task: 'Find a servo on which 1500 µs means more than 98°.' },
  { id: 'past', task: 'Find what breaks it: a pulse that drives past the end of travel.' },
];
export function met({ us, low }: { us: number; low: number }): string[] {
  const angle = angleFor(us, low);
  return [low === 900 && Math.abs(angle - 45) < 1.5 && 'aim', us === 1500 && angle > 98 && 'same', (angle < 0 || angle > 180) && 'past'].filter(Boolean) as string[];
}
