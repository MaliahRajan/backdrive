import { drop, type Floor } from '../logic/sim-rl';

export const tasks = [
  { id: 'calm', task: 'Choose a floor that the box sinks less than 5 mm into and does not bounce on (rebound under 1 mm), and drop it.' },
  { id: 'lively', task: 'Make a lively floor: the box rebounds at least 50 mm, sinks less than 10 mm, with a step of 2 ms or less.' },
  { id: 'broke', task: 'Break it: make the box leave the floor much higher than it was dropped from, over 150 mm, with a step of 5 ms or less.' },
];
export function met(s: Floor & { dropped: boolean }): string[] {
  if (!s.dropped) return [];
  const { deepest, rebound } = drop(s);
  return [deepest < 5 && rebound < 1 && 'calm', rebound >= 50 && deepest < 10 && s.dtMs <= 2 && 'lively', rebound > 150 && s.dtMs <= 5 && 'broke'].filter(Boolean) as string[];
}
