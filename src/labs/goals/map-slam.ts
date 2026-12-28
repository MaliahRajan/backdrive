import { LAST, deadReckon, endError, mapError, replay } from '../logic/slam';

export const tasks = [
  { id: 'close', task: 'Drive the whole loop, accept the true place matches and optimise until the end error is under 5 cm.' },
  { id: 'worse', task: 'Break it: with no checking, make an optimised map that is worse than odometry alone.' },
  { id: 'guard', task: 'With checking on, offer both the false match and the true ones, and still get a map within 2 cm of the walls.' },
];
export function met(s: { history: string; gate: boolean }): string[] {
  const r = replay(s.history, s.gate);
  if (r.upto < LAST || !r.solved) return [];
  const err = mapError(r.solved);
  return [r.closures.length > 0 && endError(r.solved) < 5 && 'close', !s.gate && err > mapError(deadReckon()) + 0.5 && 'worse', s.gate && r.rejected > 0 && err < 2 && 'guard'].filter(Boolean) as string[];
}
