import { park, type Park } from '../logic/arm-base';

export const tasks = [
  { id: 'table', task: 'With the ±2 cm setting, find a parking distance at which the base hits the table.' },
  { id: 'blind', task: 'Without looking again, have the box in reach on 48 or more drives but grasped on fewer than 10.' },
  { id: 'good', task: 'With ±5 cm or worse parking, grasp the box on 48 or more of the 50 drives.' },
];
export interface BaseState extends Park { run: boolean }
export function met(s: BaseState): string[] {
  if (!s.run) return [];
  const r = park(s);
  return [
    s.tolerance === 0.02 && r.hit > 0 && 'table',
    !s.look && r.reach >= 48 && r.grasp < 10 && 'blind',
    s.tolerance >= 0.05 && r.grasp >= 48 && 'good',
  ].filter(Boolean) as string[];
}
