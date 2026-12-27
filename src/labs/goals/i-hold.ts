import { kiLimit, simulate } from '../logic/integral';

export const tasks = [
  { id: 'hold', task: 'With Kp at 8 or more, be within 0.5° of level at 8 s.' },
  { id: 'soft', task: 'With Kp at 2, find the largest Ki that is still stable.' },
  { id: 'grow', task: 'Find what breaks it: a Ki that makes the swings grow.' },
];
export function met({ kp, ki }: { kp: number; ki: number }): string[] {
  const limit = kiLimit(kp);
  const end = (simulate({ kp, ki, seconds: 8 }).at(-1)!.angle * 180) / Math.PI;
  return [kp >= 8 && ki < limit && Math.abs(end) < 0.5 && 'hold', kp === 2 && ki === limit - 0.5 && 'soft', ki > limit && 'grow'].filter(Boolean) as string[];
}
