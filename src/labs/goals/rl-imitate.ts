import { score, type Follow } from '../logic/rl-imitate';

export const tasks = [
  { id: 'place', task: 'With a shin of a different length, keep the foot within 1 cm of the reference all round.' },
  { id: 'lie', task: 'Find the trap: a joint-angle term of 0.99 or more while the foot is over 4 cm off somewhere.' },
  { id: 'statue', task: 'Make a leg that never moves score a total of 0.8 or more.' },
];
export function met(s: Follow & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const r = score(s);
  return [
    s.shin !== 0.2 && s.method !== 'still' && r.worst < 1 && 'place',
    r.angles >= 0.99 && r.worst > 4 && 'lie',
    s.method === 'still' && r.total >= 0.8 && 'statue',
  ].filter(Boolean) as string[];
}
