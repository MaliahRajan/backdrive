import { begin, run, wrong, type Shape } from '../logic/see3-icp';

export const tasks = [
  { id: 'align', task: 'Start the L turned by 30 degrees or more, predict, take at least three single steps, then run it to the right place.' },
  { id: 'trap', task: 'Break it: predict it, then find a start from which the L settles in the wrong place.' },
  { id: 'slide', task: 'Predict it, then get a tiny gap with the scan clearly in the wrong place along the wall.' },
];

export type Guess = 'none' | 'right' | 'gap' | 'hidden';

export function met(s: { shape: Shape; start: number; guess: Guess; singles: number; ran: boolean }): string[] {
  if (!s.ran || s.guess === 'none') return [];
  const end = run(begin(s.shape, s.start));
  if (!end.settled) return [];
  const w = wrong(end);
  const ell = s.shape === 'ell';
  return [
    ell && Math.abs(s.start) >= 30 && s.singles >= 3 && s.guess === 'right' && Math.abs(w.angle) < 5 && w.position < 0.3 && 'align',
    ell && s.guess === 'gap' && Math.abs(w.angle) > 30 && end.gap > 0.3 && 'trap',
    !ell && s.guess === 'hidden' && end.gap < 0.1 && w.position > 0.8 && 'slide',
  ].filter(Boolean) as string[];
}
