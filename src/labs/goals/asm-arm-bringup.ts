import { STEPS } from '../logic/asm-arm';

export const tasks = [
  { id: 'broke', task: 'After at least one passed step, skip ahead and see what it costs.' },
  { id: 'named', task: 'Name the hidden fault after a test has shown it.' },
  { id: 'all', task: 'Pass all six steps in order on one build.' },
];
export function met(s: { done: number; broke: boolean; named: boolean }): string[] {
  return [s.broke && s.done > 0 && 'broke', s.named && 'named', s.done >= STEPS.length && 'all'].filter(Boolean) as string[];
}
