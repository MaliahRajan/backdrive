import { turn, type Bars } from '../logic/linkage';

export interface State extends Bars { ran: boolean }
export const tasks = [
  { id: 'jam', task: 'Find bars that stop the crank part of the way round, and run them.' },
  { id: 'swing', task: 'Run a full turn in which the rocker swings 90° or more.' },
  { id: 'smooth', task: 'Run a full turn with a swing of 60° or more and a transmission angle that never drops below 40°.' },
];
export function met(s: State): string[] {
  if (!s.ran) return [];
  const t = turn(s);
  return [!t.full && 'jam', t.full && t.swing < 180 && t.swing >= 90 - 1e-9 && 'swing', t.full && t.swing < 180 && t.swing >= 60 - 1e-9 && t.worst >= 40 - 1e-9 && 'smooth'].filter(Boolean) as string[];
}
