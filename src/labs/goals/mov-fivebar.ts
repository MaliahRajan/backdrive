import { give, hand } from '../logic/fivebar';

export interface State { q1: number; q2: number; ran: boolean }
export const SPOT = { x: 0.08, y: 0.22 };
export const tasks = [
  { id: 'spot', task: 'Put the hand within 1 cm of the square.' },
  { id: 'soft', task: 'Break it: find motor angles where a 5 N push can move the hand more than 50 mm.' },
  { id: 'jam', task: 'Command two motor angles that the links cannot follow.' },
];
export function met({ q1, q2, ran }: State): string[] {
  if (!ran) return [];
  const p = hand(q1, q2);
  if (!p) return ['jam'];
  return [Math.hypot(p.x - SPOT.x, p.y - SPOT.y) <= 0.01 && 'spot', give(q1, q2)! > 50 && 'soft'].filter(Boolean) as string[];
}
