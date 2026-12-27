import { simulate } from '../logic/control';

export const tasks = [
  { id: 'level', task: 'Bring the arm to rest within 3° of level.' },
  { id: 'slow', task: 'Find what breaks it: a loop so slow that the arm swings more than 20°.' },
  { id: 'weak', task: 'Find the largest torque limit that still cannot hold the arm level.' },
];
export function met({ kp, ms, limit }: { kp: number; ms: number; limit: number }): string[] {
  const tail = simulate({ kp, target: 0, seconds: 3, gravity: true, period: ms / 1000, limit }).slice(-2000).map((p) => (p.angle * 180) / Math.PI);
  const swing = Math.max(...tail) - Math.min(...tail);
  return [
    limit >= 0.981 && swing <= 1 && Math.abs(tail.at(-1)!) <= 3 && 'level',
    ms >= 20 && limit >= 0.981 && swing > 20 && 'slow',
    Math.abs(limit - 0.9) < 1e-9 && 'weak',
  ].filter(Boolean) as string[];
}
