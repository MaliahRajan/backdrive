import { resetsHealthy, watch, type Blink } from '../logic/firmware';

export interface State extends Blink { stuck: boolean; watchdog: boolean; ran: boolean }
export const tasks = [
  { id: 'miss', task: 'With delay(), find a button press of 400 ms or more that the board never sees.' },
  { id: 'catch', task: 'Make the board catch a press that lasts only 40 ms or less.' },
  { id: 'rescue', task: 'Make the program hang, and make sure the motor is not left running.' },
];
export function met(s: State): string[] {
  if (!s.ran || resetsHealthy(s)) return [];
  const { seen } = watch(s);
  return [
    s.method === 'delay' && s.length >= 400 && seen === null && 'miss',
    !s.stuck && s.length <= 40 && seen !== null && 'catch',
    s.stuck && s.watchdog && 'rescue',
  ].filter(Boolean) as string[];
}
