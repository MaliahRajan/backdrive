import { link, type Wiring } from '../logic/canbus';

export const tasks = [
  { id: 'clean', task: 'Receive every bit correctly with 3 V of noise or more.' },
  { id: 'single', task: 'Break the single wire: get bit errors.' },
  { id: 'pair', task: 'Find what breaks a pair: get errors with two signal wires.' },
];
/** The settings at the moment the bits are sent. */
export function met({ wiring, amp }: { wiring: Wiring; amp: number }): string[] {
  const { errors } = link(wiring, amp);
  return [
    amp >= 3 && errors === 0 && 'clean',
    wiring === 'single' && errors > 0 && 'single',
    wiring !== 'single' && errors > 0 && 'pair',
  ].filter(Boolean) as string[];
}
