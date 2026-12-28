import { lookup, type Motion, type When } from '../logic/ros-time';

export const tasks = [
  { id: 'refused', task: 'Break it: make the lookup refuse to answer.' },
  { id: 'wrong', task: 'Get an answer with no error message that puts the cup more than 20 cm from where it is.' },
  { id: 'right', task: 'With the robot moving and a picture at least 0.3 s old, place the cup within 1 cm.' },
];
export function met({ motion, delay, when }: { motion: Motion; delay: number; when: When }): string[] {
  const r = lookup(motion, delay, when);
  return [!r.ok && 'refused', r.ok && r.error > 0.2 && 'wrong', r.ok && motion !== 'still' && delay >= 0.3 - 1e-9 && r.error < 0.01 && 'right'].filter(Boolean) as string[];
}
