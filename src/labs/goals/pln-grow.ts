import { free, grow, joined, tooClose } from '../logic/flat';

export interface Grow { radius: number; growth: number; col: number; row: number; tested: boolean }
export const tasks = [
  { id: 'fooled', task: 'Find a place the grown map calls free where the real robot body hits something, and press the button.' },
  { id: 'door', task: 'Grow by exactly the robot radius, then put the robot safely in the doorway.' },
  { id: 'shut', task: 'Grow so cautiously that the planner loses a doorway this robot really fits through, and press the button.' },
];
export function met(s: Grow): string[] {
  if (!s.tested) return [];
  const planner = grow(s.growth);
  const freePlan = free(planner, [s.col, s.row]);
  const hits = tooClose(s.col, s.row, s.radius);
  const doorway = s.col === 12 && s.row >= 7 && s.row <= 9;
  return [
    freePlan && hits && 'fooled',
    s.growth === s.radius && doorway && freePlan && !hits && 'door',
    !joined(planner) && joined(grow(s.radius)) && 'shut',
  ].filter(Boolean) as string[];
}
