import { reach, type Joins } from '../logic/who-joins';

export const tasks = [
  { id: 'luck', task: 'Pick up the cup while two joins are still wrong.' },
  { id: 'still', task: 'Take that lucky setup, stop the base and run it again to watch it fail.' },
  { id: 'right', task: 'Make all three joins right and pick up the cup with the base creeping.' },
];
export function met(s: Joins & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { ok } = reach(s);
  return [ok && s.units && !s.frame && !s.fresh && 'luck', !ok && s.still && s.units && !s.frame && !s.fresh && 'still',
    ok && !s.still && s.units && s.frame && s.fresh && 'right'].filter(Boolean) as string[];
}
