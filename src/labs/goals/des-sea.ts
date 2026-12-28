import { bounce, peakForce, torqueStep } from '../logic/elastic';

export interface State { drive: 'rigid' | 'spring'; spring: number; speed: number; ran: boolean }
export const tasks = [
  { id: 'hit', task: 'Hit the wall with more than 100 N.' },
  { id: 'sense', task: 'Find a spring that can show a torque change of 0.01 N·m or less, and run it into the wall.' },
  { id: 'both', task: 'At 0.5 m/s or faster: 45 N or less on the wall, a bounce of 5 Hz or more and a torque step of 0.05 N·m or less.' },
];
export function met(s: State): string[] {
  if (!s.ran) return [];
  const k = s.drive === 'rigid' ? null : s.spring;
  const force = peakForce(k, s.speed);
  return [force > 100 && 'hit',
    k !== null && torqueStep(k) <= 0.01 && 'sense',
    k !== null && s.speed >= 0.5 - 1e-9 && force <= 45 && bounce(k) >= 5 && torqueStep(k) <= 0.05 && 'both'].filter(Boolean) as string[];
}
