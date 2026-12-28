import { current } from '../logic/electronics';

export const tasks = [
  { id: 'half', task: 'With a source of 9 V or more, set the current to exactly 0.50 A.' },
  { id: 'short', task: 'Cause a fault: make more than 10 A flow, as a near short circuit would.' },
  { id: 'work', task: 'In “Work it out”, type two right currents in a row.' },
];
export function met(s: { volts: number; ohms: number; streak: number }): string[] {
  const amps = current(s.volts, s.ohms);
  return [s.volts >= 9 && Math.abs(amps - 0.5) < 0.001 && 'half', amps > 10 && 'short', s.streak >= 2 && 'work'].filter(Boolean) as string[];
}
