import { run, type Run } from '../logic/dem-chunk';

export const tasks = [
  { id: 'stuck', task: 'Find a chunk longer than one move that still leaves the hand stuck at the pause.' },
  { id: 'through', task: 'With the box left where it is, get through the pause and reach it.' },
  { id: 'blind', task: 'Break a chunk that gets through the pause: move the box and make the hand miss it.' },
  { id: 'recover', task: 'With the box moving, still reach it.' },
];
export function met(s: Run): string[] {
  const { left, reached } = run(s);
  return [!s.boxMoves && s.k > 1 && !reached && left > 4 && 'stuck', !s.boxMoves && reached && 'through',
    s.boxMoves && s.k >= 4 && !reached && 'blind', s.boxMoves && reached && 'recover'].filter(Boolean) as string[];
}
