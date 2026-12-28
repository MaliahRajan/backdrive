import { approach, needed, type Approach } from '../logic/who-separation';

export const tasks = [
  { id: 'fast', task: 'With the hand noticed at 1.0 m or less, run the robot at 0.5 m/s or more and have it stopped before the hand arrives.' },
  { id: 'quick', task: 'Find a failure: a setting that is fine for a slow hand but not for a faster one, and run it with the faster one.' },
  { id: 'late', task: 'With a 0.5 s reaction and a 1.6 m/s hand, stop in time, noticing the hand at 1.4 m or less, with the robot at 0.2 m/s or more.' },
];
export function met(s: Approach & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { safe } = approach(s);
  return [safe && s.robot >= 0.5 && s.distance <= 1.0 && 'fast', !safe && s.hand > 0.5 && s.distance >= needed({ ...s, hand: 0.5 }) && 'quick',
    safe && s.distance <= 1.4 && s.reaction === 0.5 && s.hand === 1.6 && s.robot >= 0.2 && 'late'].filter(Boolean) as string[];
}
