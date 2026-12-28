import { pwm, type Pwm } from '../logic/sig';

export const tasks = [
  { id: 'quarter', task: 'Without visible blinking, make an average between 0.8 V and 0.9 V.' },
  { id: 'blink', task: 'Cause a fault: make a dimmed lamp that visibly blinks.' },
  { id: 'same', task: 'Run one duty cycle at two frequencies, one at least 10 times the other.' },
];
export function met(s: Pwm & { ran: boolean; previous: Pwm | null }): string[] {
  if (!s.ran) return [];
  const { average, blinks } = pwm(s), p = s.previous;
  const tenfold = p !== null && Math.max(p.hz, s.hz) >= 10 * Math.min(p.hz, s.hz);
  return [!blinks && average >= 0.8 && average <= 0.9 && 'quarter', blinks && 'blink', tenfold && p.duty === s.duty && s.duty > 0 && s.duty < 100 && 'same'].filter(Boolean) as string[];
}
