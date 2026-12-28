import { run, type Mission } from '../logic/who-mission';

export const tasks = [
  { id: 'liar', task: 'With the home marker on, turn the grasp check off and catch the robot reporting success when it failed.' },
  { id: 'timid', task: 'With retries allowed, make the robot so fussy that it gives up in half the runs or more.' },
  { id: 'good', task: 'Complete at least 17 of the 20 runs.' },
];
export function met(s: Mission & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { count } = run(s);
  return [s.marker && s.check === 'none' && count.wrong >= 5 && 'liar', s.retries >= 1 && count['gave up'] >= 10 && 'timid',
    count.done >= 17 && 'good'].filter(Boolean) as string[];
}
