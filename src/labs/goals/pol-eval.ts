import { wilson, type Pair } from '../logic/pol-eval';

/** `a` and `b` are the successes of the last run, or null before one. */
export interface Result { pair: Pair; n: number; a: number | null; b: number | null }
export const tasks = [
  { id: 'phantom', task: 'Invent a winner: with two identical policies, get a run where one scores at least 30 percentage points more than the other.' },
  { id: 'upset', task: 'Get the wrong answer: with B truly better than A, and no more than 20 trials each, get a run where A scores more.' },
  { id: 'clear', task: 'With true rates of 65% and 80%, run enough trials that the two intervals do not overlap.' },
];
export function met({ pair, n, a, b }: Result): string[] {
  if (a === null || b === null) return [];
  const [, highA] = wilson(a, n), [lowB] = wilson(b, n);
  return [pair === 'same' && 10 * Math.abs(a - b) >= 3 * n && 'phantom', pair !== 'same' && n <= 20 && a > b && 'upset',
    pair === 'close' && lowB > highA && 'clear'].filter(Boolean) as string[];
}
