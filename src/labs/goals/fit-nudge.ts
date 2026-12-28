import { nudge } from '../logic/fitting';

export interface Nudged { t1: number; t2: number; d1: number; d2: number; nudged: boolean }
export const tasks = [
  { id: 'up', task: 'From any pose, move the hand 2 cm straight up: end within 3 mm of that.' },
  { id: 'break', task: 'Make J times the step a bad guess: 5 cm or more from where the hand really goes.' },
  { id: 'stuck', task: 'Find a pose where no small step can move the hand towards or away from the shoulder, and nudge a joint there.' },
];
export function met({ t1, t2, d1, d2, nudged }: Nudged): string[] {
  if (!nudged || (d1 === 0 && d2 === 0)) return [];
  const { real, miss } = nudge(t1, t2, d1, d2);
  return [
    Math.hypot(real.x, real.y - 2) <= 0.3 && 'up',
    miss >= 5 && 'break',
    t2 % 180 === 0 && 'stuck',
  ].filter(Boolean) as string[];
}
