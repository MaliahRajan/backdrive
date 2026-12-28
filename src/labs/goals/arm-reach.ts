import { forward, length, sub } from '../logic/arm';

export interface Joints { t1: number; t2: number }
export const SPOT = { x: 14.1, y: 29.1 };
export const tasks = [
  { id: 'spot', task: 'Put the hand on the spot at (14.1, 29.1), within 5 mm, with θ₂ positive.' },
  { id: 'other', task: 'Reach the same spot again with θ₂ negative.' },
  { id: 'near', task: 'Bring the hand as close to the shoulder as this arm allows.' },
  { id: 'strike', task: 'Find what breaks it: push the elbow below the table while the hand stays above it.' },
];
export function met({ t1, t2 }: Joints): string[] {
  const { elbow, hand } = forward(t1, t2);
  const on = length(sub(hand, SPOT)) <= 0.5;
  return [on && t2 > 0 && 'spot', on && t2 < 0 && 'other', length(hand) <= 5.05 && 'near', elbow.y < -0.01 && hand.y > 0.01 && 'strike'].filter(Boolean) as string[];
}
