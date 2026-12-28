import { LEG_Y, reallyHits, reportsHit, type Motion } from '../logic/collide';

export const tasks = [
  { id: 'miss', task: 'Without padding, find a drive that the checker passes although the robot really hits the leg.' },
  { id: 'safe', task: 'With padding and steps of 30 cm or more, find a passing drive on a line no more than 35 cm from the leg’s centre.' },
  { id: 'alarm', task: 'Make the padded checker refuse a drive that really is clear.' },
];
export function met(s: Motion & { checked: boolean }): string[] {
  if (!s.checked) return [];
  const says = reportsHit(s), real = reallyHits(s);
  return [!s.pad && !says && real && 'miss', s.pad && s.step >= 30 && Math.abs(s.y - LEG_Y) <= 35 && !says && 'safe', s.pad && says && !real && 'alarm'].filter(Boolean) as string[];
}
