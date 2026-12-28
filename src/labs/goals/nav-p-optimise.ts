import { descend, gapAlongLine, gapAtPoints, guess, isSettled, type Guess } from '../logic/nav-optimise';

export const ROUNDS = 1000;
export const tasks = [
  { id: 'sides', task: 'Get a path whose whole line misses the table from the first guess above, and another from below.' },
  { id: 'straight', task: 'Start straight with an obstacle weight of 4 or more. See that extra weight does not free it.' },
  { id: 'cut', task: 'Find a path where every waypoint misses the table but the line between them does not.' },
  { id: 'blow', task: 'Make the optimiser blow up, then cure it by changing only the step size.' },
];
/** A run is recorded as "guess,pieces,weight,step". */
export function outcome(run: string) {
  const [kind, pieces, weight, step] = run.split(',') as [Guess, string, string, string];
  const { path, fine } = descend(guess(kind, Number(pieces)), { weight: Number(weight), step: Number(step), rounds: ROUNDS });
  return { kind, weight: Number(weight), path, fine, settled: fine && isSettled(path, Number(weight), Number(step)), line: gapAlongLine(path), points: gapAtPoints(path) };
}
export function met(s: { runs: string[] }): string[] {
  const last = s.runs.at(-1);
  if (!last) return [];
  const now = outcome(last);
  const clearFrom = (kind: Guess) => s.runs.some((r) => r.startsWith(kind) && ((o) => o.settled && o.line >= 0)(outcome(r)));
  const sameButStep = (r: string) => r.split(',').slice(0, 3).join() === last.split(',').slice(0, 3).join();
  return [
    clearFrom('above') && clearFrom('below') && 'sides',
    now.kind === 'straight' && now.weight >= 4 && now.settled && now.line < 0 && 'straight',
    now.settled && now.points >= 0 && now.line < -0.05 && 'cut',
    now.settled && s.runs.some((r) => sameButStep(r) && !outcome(r).fine) && 'blow',
  ].filter(Boolean) as string[];
}
