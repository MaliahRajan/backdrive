import { shift, type Policy } from '../logic/arm-recover';

export const tasks = [
  { id: 'silent', task: 'Look again with a retry limit of 2 or more, and still end a shift with false “done” reports.' },
  { id: 'waste', task: 'Retry the same way until 400 or more grasps are made and 30 or more jobs still need help.' },
  { id: 'good', task: 'Place 185 or more of the 200 boxes with no false “done”, allowing no more than 2 retries.' },
];
export interface RecoverState extends Policy { run: boolean }
export function met(s: RecoverState): string[] {
  if (!s.run) return [];
  const c = shift(s);
  return [
    s.recovery === 'look' && s.limit >= 2 && c.falseDone > 0 && 'silent',
    s.recovery === 'same' && c.attempts >= 400 && c.help >= 30 && 'waste',
    s.limit <= 2 && c.placed >= 185 && c.falseDone === 0 && 'good',
  ].filter(Boolean) as string[];
}
