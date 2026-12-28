import { deploy, lateMs, type Deploy } from '../logic/s2r';

export const tasks = [
  { id: 'swap', task: 'Break it: get the scaling right but leave two inputs swapped, and run.' },
  { id: 'scale', task: 'Break it another way: inputs in the right order, scaling forgotten.' },
  { id: 'late', task: 'Feed it correctly, keep 32 bits, and make it so slow that actions arrive 40 ms late.' },
  { id: 'coarse', task: 'Feed it correctly and cut the weights until the error passes 10°.' },
  { id: 'ship', task: 'Deploy it properly in 8 bits, on time, with less than 8° of error.' },
];
export interface State extends Deploy { ran: boolean }
export function met(s: State): string[] {
  if (!s.ran) return [];
  const fed = !s.swapped && s.scaled;
  const { error } = deploy(s);
  return [
    s.swapped && s.scaled && 'swap',
    !s.swapped && !s.scaled && error > 15 && 'scale',
    fed && s.bits === 32 && lateMs(s.network) === 40 && 'late',
    fed && s.bits < 8 && error > 10 && 'coarse',
    fed && s.bits === 8 && lateMs(s.network) === 0 && error < 8 && 'ship',
  ].filter(Boolean) as string[];
}
