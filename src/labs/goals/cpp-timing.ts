import { PERIOD, TRIPS, runLoop, type Loop } from '../logic/cpp-timing';

export const tasks = [
  { id: 'drift', task: 'With no slow trip, make 100 trips take longer than 2 seconds by sleeping for a period.' },
  { id: 'keep', task: 'With at least 15 ms of work each trip and no slow trip, finish 100 trips in exactly 2 seconds.' },
  { id: 'burst', task: 'Make two trips start less than 20 ms apart.' },
  { id: 'overrun', task: 'Break the schedule: sleep until a deadline and still fail to keep 20 ms, with no slow trip.' },
];
export function met(s: Loop & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { total, shortest } = runLoop(s);
  return [
    s.method === 'for' && !s.slow && total > PERIOD * TRIPS && 'drift',
    !s.slow && s.work >= 15 && total === PERIOD * TRIPS && 'keep',
    shortest < PERIOD && 'burst',
    s.method === 'until' && !s.slow && total > PERIOD * TRIPS && 'overrun',
  ].filter(Boolean) as string[];
}
