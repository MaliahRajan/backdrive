import { look } from '../logic/vis-corners';

export const tasks = [
  { id: 'corner', task: 'Find a window that changes whichever way it moves, and has no twin elsewhere.' },
  { id: 'edge', task: 'Find a window that some moves leave exactly the same and others change.' },
  { id: 'twin', task: 'Break it: find a corner that cannot be told apart from a window somewhere else.' },
];
/** A mission counts only when the learner said what kind of window it was before testing it. */
export function met(s: { x: number; y: number; guess: string; tested: boolean }): string[] {
  if (!s.tested) return [];
  const { kind, twin } = look(s.x, s.y);
  if (s.guess !== kind) return [];
  return [kind === 'corner' && !twin && 'corner', kind === 'edge' && 'edge', kind === 'corner' && twin && 'twin'].filter(Boolean) as string[];
}
