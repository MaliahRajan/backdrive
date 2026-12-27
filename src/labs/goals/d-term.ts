import { jitter, measures, simulatePd } from '../logic/derivative';

export const tasks = [
  { id: 'clean', task: 'Overshoot under 1%, with sensor jitter under 0.1 N·m.' },
  { id: 'kick', task: 'Find what breaks it: ask for more than 100 N·m at the first step.' },
  { id: 'lag', task: 'With Kd at 0.2 or more, make the filter so slow that overshoot passes 40%.' },
];
export function met({ kp, kd, tau, on }: { kp: number; kd: number; tau: number; on: 'error' | 'measurement' }): string[] {
  const { trace, asked } = simulatePd({ kp, kd, tau: tau / 1000, on, seconds: 2 });
  const over = measures(trace).overshoot;
  return [
    over < 1 && jitter(kd, tau / 1000) < 0.1 && 'clean',
    Math.abs(asked[0]!) > 100 && 'kick',
    kd >= 0.2 && tau > 0 && over > 40 && 'lag',
  ].filter(Boolean) as string[];
}
