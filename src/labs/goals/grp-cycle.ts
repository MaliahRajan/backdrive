import { cycle, type Settings } from '../logic/pick';

export const tasks = [
  { id: 'lie', task: 'Make the robot report a finished job with no box on the table. Press Run cycle.' },
  { id: 'catch', task: 'With checks on, have the robot notice that it lost the box on the way up.' },
  { id: 'clean', task: 'With checks on, fast moves and a camera error of 6 mm or more towards the neighbour, place the box.' },
];
export interface CycleState extends Settings { pressed: boolean }
export function met(s: CycleState): string[] {
  if (!s.pressed) return [];
  const { result } = cycle(s);
  return [
    !s.box && result === 'reported done, box not moved' && 'lie',
    s.checks && result === 'lost, noticed' && 'catch',
    s.checks && s.box && s.accel >= 8 && s.error >= 6 && result === 'placed' && 'clean',
  ].filter(Boolean) as string[];
}
