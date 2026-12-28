import { handVelocity } from '../logic/kin-arm';

export interface Moving { t1: number; t2: number; w1: number; w2: number; moving: boolean }
export const tasks = [
  { id: 'straight', task: 'Using both joints, move the hand at 5 cm/s or more along +x, with under 0.5 cm/s of up or down.' },
  { id: 'still', task: 'Find the odd pose: both joints turning, and the hand not moving at all.' },
  { id: 'fast', task: 'Reach a hand speed of 25 cm/s with neither joint faster than 30 °/s.' },
];
export function met({ t1, t2, w1, w2, moving }: Moving): string[] {
  if (!moving || w1 === 0 || w2 === 0) return [];
  const { total } = handVelocity(t1, t2, w1, w2);
  const speed = Math.hypot(total.x, total.y);
  return [
    total.x >= 5 && Math.abs(total.y) <= 0.5 && 'straight',
    speed < 0.05 && 'still',
    speed >= 25 && Math.abs(w1) <= 30 && Math.abs(w2) <= 30 && 'fast',
  ].filter(Boolean) as string[];
}
