import { regulate, type Reg } from '../logic/sig';

export const tasks = [
  { id: 'hot', task: 'Power up a regulator that makes 5 W of heat or more.' },
  { id: 'cool', task: 'From 11.1 V or more, feed 1 A or more with under 2 W of heat.' },
  { id: 'drop', task: 'Power up where the output is below 4.75 V, too low for a 5 V computer.' },
];
export function met(s: Reg & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { vout, heat } = regulate(s);
  return [heat >= 5 && 'hot', s.vin >= 11.1 && s.load >= 1 && heat < 2 && 'cool', vout < 4.75 && s.load > 0 && 'drop'].filter(Boolean) as string[];
}
