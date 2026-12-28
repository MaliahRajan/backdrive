import { feed, SERVO_MIN, type Run } from '../logic/asm-wire';

export const tasks = [
  { id: 'brown', task: 'Switch on a lead that leaves the servo below its 3.7 V minimum.' },
  { id: 'thin', task: 'For 2 m and 2 A with good contacts, switch on the thinnest wire that still delivers 4.5 V.' },
  { id: 'find', task: 'In the lower bench, measure, then name the bad contact correctly.' },
];
/** The lead as switched on. `found` is true once a measured, correct diagnosis was made. */
export function met(s: Run & { found?: boolean }): string[] {
  const { end } = feed(s);
  const thin = Math.abs(s.length - 2) < 0.01 && Math.abs(s.amps - 2) < 0.01 && !s.poor && s.awg === 22 && end >= 4.5;
  return [end < SERVO_MIN && 'brown', thin && 'thin', s.found && 'find'].filter(Boolean) as string[];
}
