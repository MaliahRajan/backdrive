import { BOX_D, FB, search, WALL_D, within } from '../logic/vis-stereo';

export const tasks = [
  { id: 'box', task: 'Search with a window on the near box, work out its depth yourself, set it and check.' },
  { id: 'plain', task: 'Break it: say what you expect, then find a plain wall window whose best shift is wrong.' },
  { id: 'stripes', task: 'Say what you expect, then find a striped window where shifts far apart score alike.' },
];
export function met(s: { col: number; half: number; answer: number; guess: string; searched: boolean }): string[] {
  if (!s.searched) return [];
  const r = search(s.col, s.half);
  return [
    within(s.col, s.half, 'near box') && r.best === BOX_D && Math.abs(s.answer - FB / BOX_D) <= 0.051 && 'box',
    s.guess === 'several' && within(s.col, s.half, 'plain wall') && r.best !== WALL_D && 'plain',
    s.guess === 'several' && within(s.col, s.half, 'striped wall') && r.near.at(-1)! - r.near[0]! >= 4 && 'stripes',
  ].filter(Boolean) as string[];
}
