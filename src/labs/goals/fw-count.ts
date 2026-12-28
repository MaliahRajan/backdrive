import { busy, interrupted, polled, sent, type Pulses } from '../logic/interrupts';

export interface State extends Pulses { method: 'poll' | 'irq'; ran: boolean }
export const tasks = [
  { id: 'missed', task: 'By polling every 5 ms or faster, still lose more than half the pulses.' },
  { id: 'caught', task: 'Count every pulse at 500 pulses a second or more.' },
  { id: 'swamped', task: 'Make the handler so slow that interrupts lose pulses too.' },
];
export function met(s: State): string[] {
  if (!s.ran) return [];
  return [
    s.method === 'poll' && s.loopMs <= 5 && 2 * polled(s) < sent(s.rate) && 'missed',
    s.method === 'irq' && s.rate >= 500 && interrupted(s) === sent(s.rate) && busy(s) < 100 && 'caught',
    s.method === 'irq' && interrupted(s) < sent(s.rate) && 'swamped',
  ].filter(Boolean) as string[];
}
