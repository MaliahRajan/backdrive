import { update, type Reuse } from '../logic/rl-clip';

export const tasks = [
  { id: 'gain', task: 'With clipping on, raise the true score from 0.18 to 0.45 or more.' },
  { id: 'wreck', task: 'Find what breaks it: end with a true score below 0.05.' },
  { id: 'safe', task: 'At 160 passes and step size 0.3, find a clip that ends above 0.45 on all five batches.' },
];
export function met(s: Reuse & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { score } = update(s);
  const safe = s.clip > 0 && s.passes === 160 && s.rate === 0.3 && [1, 2, 3, 4, 5].every((seed) => update({ ...s, seed }).score > 0.45);
  return [s.clip > 0 && score >= 0.45 && 'gain', score < 0.05 && 'wreck', safe && 'safe'].filter(Boolean) as string[];
}
