import { speed, survey } from '../logic/bal-gait';

/** Offsets are fractions of a cycle after the left front foot lands. `period` in seconds. */
export interface Gait { duty: number; rf: number; lh: number; rh: number; period: number; ran: boolean }

export const tasks = [
  { id: 'stable', task: 'Make a gait that travels at 10 cm/s or more with a margin of at least 0.1 cm the whole time.' },
  { id: 'three', task: 'Break it: keep at least three feet down at all times and still get a margin below zero.' },
  { id: 'fly', task: 'Make a gait with all four feet in the air at some moment, travelling at 40 cm/s or more.' },
];

export function met(g: Gait): string[] {
  if (!g.ran) return [];
  const { fewest, worst } = survey({ LF: 0, RF: g.rf, LH: g.lh, RH: g.rh }, g.duty);
  const v = speed(g.duty, g.period);
  return [
    v >= 10 - 1e-9 && worst >= 0.1 && 'stable',
    fewest >= 3 && worst < 0 && 'three',
    fewest === 0 && v >= 40 - 1e-9 && 'fly',
  ].filter(Boolean) as string[];
}
