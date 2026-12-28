import { apparent } from '../logic/sig';

export interface Sample { f: number; rate: number; ran: boolean }
export const tasks = [
  { id: 'alias', task: 'Cause a fault: make a signal look like a slower wave that is not there.' },
  { id: 'flat', task: 'Make a moving signal read as a flat line.' },
  { id: 'good', task: 'Record a signal of 12 Hz or more with at least five readings in each cycle.' },
];
export function met({ f, rate, ran }: Sample): string[] {
  if (!ran) return [];
  const seen = apparent(f, rate);
  return [seen > 0 && seen < f && 'alias', seen === 0 && 'flat', f >= 12 && rate >= 5 * f && 'good'].filter(Boolean) as string[];
}
