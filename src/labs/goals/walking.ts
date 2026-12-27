import { gaits, score, winner, type Weights } from '../logic/reward';

export const tasks = [
  { id: 'statue', task: 'Make standing still the best-paid behaviour.' },
  { id: 'no-air', task: 'Get walking to win without paying for lifting the feet.' },
  { id: 'hack', task: 'Find what breaks it: make the frantic hop win.' },
];
export function met(w: Weights): string[] {
  const best = winner(w);
  if (gaits.filter((g) => Math.abs(score(g, w) - score(best, w)) < 1e-9).length > 1) return [];
  return [best.id === 'still' && 'statue', best.id === 'walk' && w.airTime === 0 && 'no-air', best.id === 'hop' && 'hack'].filter(Boolean) as string[];
}
