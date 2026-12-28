import { supports } from '../logic/dyn-force';

/** `fresh` is true when this load at this place has not been checked before. */
export interface Beam { load: number; x: number; guess: number; checked: boolean; fresh: boolean }

export const tasks = [
  { id: 'guess', task: 'With 1 kg or more placed away from the 50 cm mark, work out the right support’s force and get it within 0.5 N at the first check of that load.' },
  { id: 'even', task: 'Place a load of 1 kg or more so that both supports push equally (within 0.2 N).' },
  { id: 'tip', task: 'Break it: make the shelf tip.' },
];

export function met(s: Beam): string[] {
  if (!s.checked) return [];
  const { left, right, tips } = supports(s.load, s.x);
  return [
    !tips && s.fresh && s.load >= 1 && s.x !== 50 && Math.abs(s.guess - right) <= 0.5 + 1e-9 && 'guess',
    !tips && s.load >= 1 && Math.abs(left - right) <= 0.2 + 1e-9 && 'even',
    tips && 'tip',
  ].filter(Boolean) as string[];
}
