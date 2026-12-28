import { load, schedule, type Plan } from '../logic/realtime';

export interface State extends Plan { guess: 'none' | 'motor' | 'sensor' | 'log'; ran: boolean }
export const tasks = [
  { id: 'blocked', task: 'With no interrupting, predict and then show that the motor job misses a deadline although the processor is not overloaded.' },
  { id: 'rescue', task: 'Give the log job 20 ms or more of work and run all three jobs with no deadline missed.' },
  { id: 'overload', task: 'Ask for more than 100% of the processor. Predict and show that only the log job misses.' },
];
export function met(s: State): string[] {
  if (!s.ran) return [];
  const [motor, sensor, log] = schedule(s).missed as [number, number, number];
  return [
    s.mode === 'finish' && s.guess === 'motor' && motor > 0 && load(s) <= 100 && 'blocked',
    s.log >= 20 && motor + sensor + log === 0 && 'rescue',
    load(s) > 100 && s.guess === 'log' && motor === 0 && sensor === 0 && log > 0 && 'overload',
  ].filter(Boolean) as string[];
}
