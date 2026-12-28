import { miss, TRUE_F, TRUE_K1, type Guess } from '../logic/vis-calib';

export const tasks = [
  { id: 'fit', task: 'Using all the dots, bring the miss under 1 pixel.' },
  { id: 'fooled', task: 'Break it: using only the middle dots, get under 1 pixel with a k1 that is wrong by 0.2 or more.' },
  { id: 'caught', task: 'Catch it: keep f at 500 and a k1 wrong by 0.2 or more, and measure on all the dots.' },
];
export function met(s: Guess & { measured: boolean }): string[] {
  if (!s.measured) return [];
  const e = miss(s), wrong = Math.abs(s.k1 - TRUE_K1) > 0.2 - 1e-9;
  return [
    s.dots === 'all' && e < 1 && 'fit',
    s.dots === 'middle' && wrong && e < 1 && 'fooled',
    s.dots === 'all' && wrong && s.f === TRUE_F && e > 3 && 'caught',
  ].filter(Boolean) as string[];
}
