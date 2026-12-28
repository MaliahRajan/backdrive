import { stopGap, type Timing } from '../logic/basics';

export const tasks = [
  { id: 'sharp', task: 'At 40 cm each second or more, reading every 0.1 s or quicker, stop within 1 cm of the mark.' },
  { id: 'late', task: 'With no delay at all, make it crash.' },
  { id: 'stale', task: 'Reading every 0.2 s or quicker, find what still makes it crash.' },
];
export function met(t: Timing): string[] {
  const gap = stopGap(t);
  return [t.speed >= 40 && t.period <= 0.1 && gap >= 29 && 'sharp', t.delay === 0 && gap === 0 && 'late', t.period <= 0.2 && gap === 0 && 'stale'].filter(Boolean) as string[];
}
