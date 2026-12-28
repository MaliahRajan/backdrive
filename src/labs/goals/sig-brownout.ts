import { sag, type Sag } from '../logic/sig';

export const tasks = [
  { id: 'reset', task: 'Start the motors and make the computer reset.' },
  { id: 'ride', task: 'With a battery at 7.4 V or less and 3 A or more in each motor, start without a reset.' },
  { id: 'low', task: 'Start safely on a fuller battery, then lower only the battery voltage and reset.' },
];
export function met(s: Sag & { ran: boolean; previous: Sag | null }): string[] {
  if (!s.ran) return [];
  const { reset } = sag(s), p = s.previous;
  const same = p !== null && p.ohms === s.ohms && p.start === s.start && p.dropout === s.dropout;
  return [reset && 'reset', !reset && s.emf <= 7.4 && s.start >= 3 && 'ride', reset && same && p.emf > s.emf && !sag(p).reset && 'low'].filter(Boolean) as string[];
}
