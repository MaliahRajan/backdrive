import { optimise, type Design } from '../logic/rl-reward';

export const tasks = [
  { id: 'arrive', task: 'Make the best behaviour "walk": 0.5 m/s to the goal, then stop.' },
  { id: 'farm', task: 'Find what breaks it: make shuffling on the spot pay best.' },
  { id: 'quit', task: 'With progress rewarded, make throwing itself over pay best.' },
  { id: 'fixed', task: 'Keep −1 for each step upright and still make it walk to the goal and stop.' },
];
export function met(s: Design & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { winners } = optimise(s);
  if (winners.length !== 1) return [];
  const best = winners[0]!;
  return [
    best === 'walk' && 'arrive',
    best === 'shuffle' && 'farm',
    best === 'throw itself over' && s.weight > 0 && 'quit',
    s.living === -1 && ['walk slowly', 'walk', 'walk fast'].includes(best) && 'fixed',
  ].filter(Boolean) as string[];
}
