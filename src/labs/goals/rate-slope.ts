import { slope, speed } from '../logic/rate';

export const tasks = [
  { id: 'close', task: 'With exact readings, at 1 s or later, measure the speed to within 0.1 cm/s.' },
  { id: 'broken', task: 'Break it: with whole-centimetre readings and an interval of 0.1 s or less, at 1 s or later, get an answer wrong by more than half the true speed.' },
  { id: 'rescue', task: 'With whole-centimetre readings, at 1 s or later, get within 1 cm/s of the true speed.' },
];
export function met(s: { t: number; h: number; whole: boolean; measured: boolean }): string[] {
  if (!s.measured || s.t < 1) return [];
  const miss = Math.abs(slope(s) - speed(s.t));
  return [!s.whole && miss <= 0.1 && 'close', s.whole && s.h <= 0.1 && miss > speed(s.t) / 2 && 'broken', s.whole && miss <= 1 && 'rescue'].filter(Boolean) as string[];
}
