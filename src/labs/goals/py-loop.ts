import { STOP, trace, type Loop } from '../logic/python-loop';

export const tasks = [
  { id: 'exact', task: 'Starting 85 cm or more away, run the program to its end with the gap at exactly 30 cm, using a move that is not 5 or 10 cm.' },
  { id: 'forever', task: 'Break it: make a loop that never stops by itself.' },
  { id: 'never', task: 'Finish a run in which the line that moves the robot never runs.' },
];
export function met(s: Loop & { finished: boolean }): string[] {
  if (!s.finished) return [];
  const { gap, trips, runaway } = trace(s);
  const exact = !runaway && gap === STOP && s.start >= 85 && s.move !== 5 && s.move !== 10;
  return [exact && 'exact', runaway && 'forever', !runaway && trips === 0 && 'never'].filter(Boolean) as string[];
}
