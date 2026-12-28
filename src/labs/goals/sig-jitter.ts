import { jitter, type Job } from '../logic/sig';

export const tasks = [
  { id: 'tight', task: 'Run the motor job every 2 ms or less without missing a single loop.' },
  { id: 'late', task: 'Cause a fault: make the small computer miss loops of the motor job.' },
  { id: 'big', task: 'Cause a fault: give the microcontroller a job that is too big for it.' },
];
export function met(s: Job & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { missed } = jitter(s);
  return [s.job === 'motors' && s.period <= 2 && missed === 0 && 'tight', s.board === 'sbc' && s.job === 'motors' && missed > 0 && 'late', s.board === 'mcu' && s.job === 'vision' && missed > 0 && 'big'].filter(Boolean) as string[];
}
