import { best, cost, misses, readings, GOOD } from '../logic/fitting';

export interface Fit { a: number; c: number; rate: number; outlier: boolean; steps: number; scored: boolean; rose: boolean; moved: boolean; from: number }
export const tasks = [
  { id: 'walk', task: 'Without the bad reading, start where the cost is above 0.5 and use three or more downhill steps to bring it within 0.001 of the lowest possible.' },
  { id: 'diverge', task: 'Choose a step size that makes the cost go up, and take three or more steps with it.' },
  { id: 'resist', task: 'Add the bad reading. Then move the line yourself until it is within 1 cm of all five readings as they were before one went wrong (12.1, 21.8, 32.5, 41.9 and 52.2 cm), and score it.' },
];
export function met({ a, c, rate, outlier, steps, scored, rose, moved, from }: Fit): string[] {
  const y = readings(outlier), low = best(y);
  return [
    !outlier && steps >= 3 && from > 0.5 && cost(a, c, y) <= cost(low.a, low.c, y) + 0.001 && 'walk',
    rose && rate > 0.1 && steps >= 3 && 'diverge',
    outlier && moved && scored && misses(a, c, GOOD).every((m) => Math.abs(m) <= 0.1 + 1e-9) && 'resist',
  ].filter(Boolean) as string[];
}
