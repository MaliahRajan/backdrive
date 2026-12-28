import { position, DURATION, total, type Sum } from '../logic/rate';

export const tasks = [
  { id: 'fine', task: 'With a true speed sensor, get the sum within 0.5 cm of the real distance.' },
  { id: 'lucky', task: 'With a sensor that reads high, still get within 0.5 cm: two errors that cancel.' },
  { id: 'drift', task: 'With the smallest step, make the sum wrong by more than 5 cm.' },
];
export function met(s: Sum & { added: boolean }): string[] {
  if (!s.added) return [];
  const miss = Math.abs(total(s) - position(DURATION));
  return [s.bias === 0 && miss <= 0.5 && 'fine', s.bias > 0 && miss <= 0.5 && 'lucky', s.dt === 0.01 && miss > 5 && 'drift'].filter(Boolean) as string[];
}
