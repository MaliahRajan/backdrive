import { ikRun, type Ask } from '../logic/kin-arm';

export interface Tried extends Ask { steps: number }
export const tasks = [
  { id: 'solve', task: 'Solve for the target (−20, 10): end within 1 mm of it.' },
  { id: 'other', task: 'Solve (−20, 10) again, ending with the elbow angle negative.' },
  { id: 'leap', task: 'Leave the target at (25, 15). Start the plain method with the elbow within 10° of straight, and make its first step turn a joint more than 180°.' },
  { id: 'far', task: 'Ask for a target at least 38 cm away. With damping, settle within 5 mm of the closest the arm can get.' },
];
export function met(s: Tried): string[] {
  if (s.steps < 1) return [];
  const run = ikRun(s, s.steps);
  const r = Math.hypot(s.x, s.y);
  const wanted = s.x === -20 && s.y === 10 && run.miss <= 0.1;
  return [
    wanted && run.t2 > 0 && 'solve',
    wanted && run.t2 < 0 && 'other',
    s.method === 'plain' && s.x === 25 && s.y === 15 && Math.abs(s.t2) <= 10 && run.first > 180 && 'leap',
    s.method === 'damped' && r >= 38 && run.miss <= r - 35 + 0.5 && 'far',
  ].filter(Boolean) as string[];
}
