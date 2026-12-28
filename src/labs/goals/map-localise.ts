import { run } from '../logic/mcl';

export const tasks = [
  { id: 'global', task: 'Starting from anywhere, drive until the filter has found the robot: error under 30 cm after 10 or more steps.' },
  { id: 'lost', task: 'Make the filter sure and wrong: 8 in 10 particles together, more than 80 cm from the robot.' },
  { id: 'recover', task: 'After the filter has found the robot, carry it off, then drive until it is found again: 10 or more steps later, error under 30 cm.' },
];
export function met(s: { n: number; known: boolean; fresh: number; history: string }): string[] {
  if (!s.history) return [];
  const r = run(s.history, s.n, s.known, s.fresh);
  if (r.error === null) return [];
  const found = r.error < 30;
  const carried = s.history.lastIndexOf('K'), since = s.history.length - carried - 1;
  // Recovery counts only if the filter had the robot just before it was carried off.
  const before = carried > 0 ? run(s.history.slice(0, carried), s.n, s.known, s.fresh) : null;
  const had = before !== null && before.error !== null && before.error < 30 && before.share >= 0.8;
  return [!s.known && !s.history.includes('K') && s.history.length >= 10 && found && 'global', r.share >= 0.8 && r.error > 80 && 'lost', had && since >= 10 && found && 'recover'].filter(Boolean) as string[];
}
