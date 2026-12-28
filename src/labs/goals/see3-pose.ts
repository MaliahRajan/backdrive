import { score, type Method, type Thing } from '../logic/see3-pose';

export const tasks = [
  { id: 'twin', task: 'Find a pose that is wrong by more than 80 degrees and yet looks right: the blue outline lies on the dots (ADD-S, explained in Part 3, below 0.2 cm). Predict it first.' },
  { id: 'hidden', task: 'Break it: hide part of the L until the main direction is more than 20 degrees wrong, but not as far as half a turn. Predict it first.' },
  { id: 'fit', task: 'With at least 30% of the L hidden and a turn of 90 degrees or more, choose a method that gets within 5 degrees. Predict it first.' },
];

export type Guess = 'none' | 'small' | 'half' | 'large';
export interface Lab { thing: Thing; angle: number; hidden: number; method: Method; guess: Guess; ran: boolean }

export function met(s: Lab): string[] {
  if (!s.ran || s.guess === 'none') return [];
  const r = score(s.thing, s.angle, s.hidden, s.method);
  return [
    s.guess === 'half' && s.thing !== 'ell' && r.turn > 80 && r.adds < 0.2 && 'twin',
    s.guess === 'large' && s.thing === 'ell' && s.method === 'axis' && s.hidden > 0 && r.turn > 20 && r.turn < 150 && 'hidden',
    s.guess === 'small' && s.thing === 'ell' && s.hidden >= 30 && Math.abs(s.angle) >= 90 && r.turn < 5 && 'fit',
  ].filter(Boolean) as string[];
}
