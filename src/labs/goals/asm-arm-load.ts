import { arm, type Pose } from '../logic/asm-arm';

export const tasks = [
  { id: 'table', task: 'Command a pose that drives the arm into the table.' },
  { id: 'over', task: 'Command a pose that asks more of a servo than the holding limit.' },
  { id: 'carry', task: 'Carry 100 g with the tip 10 cm or more out from the shoulder, within the limit and clear of the table.' },
];
export function met(s: Pose): string[] {
  const { hits, over, tip } = arm(s);
  return [hits && 'table', over && 'over', s.grams >= 100 && tip.x >= 0.1 - 1e-9 && !hits && !over && 'carry'].filter(Boolean) as string[];
}
