import type { Integrator } from '../logic/pendulum';

export const tasks = [
  { id: 'hold', task: 'At a timestep of 0.02 s or more and no damping, keep the energy within 8% for 5 simulated seconds.' },
  { id: 'damp', task: 'With Semi-implicit Euler or RK4, let damping remove more than half the energy.' },
  { id: 'blow', task: 'Find what breaks it: explicit Euler at the largest timestep, over twice the energy.' },
];
export function met(s: { kind: Integrator; dt: number; damping: number; t: number; ratio: number }): string[] {
  return [
    s.kind !== 'euler' && s.dt >= 0.02 && s.damping === 0 && s.t >= 5 && Math.abs(s.ratio - 1) < 0.08 && 'hold',
    s.kind !== 'euler' && s.damping > 0 && s.ratio < 0.5 && 'damp',
    s.kind === 'euler' && s.dt >= 0.05 && s.ratio > 2 && 'blow',
  ].filter(Boolean) as string[];
}
