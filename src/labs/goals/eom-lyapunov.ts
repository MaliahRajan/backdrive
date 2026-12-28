import { run, score, type Gains } from '../logic/eom-lyapunov';

export type Release = Gains & { released: boolean };

export const tasks = [
  { id: 'proof', task: 'With a loop period of 50 ms or more, end within 1° of the target without V ever rising.' },
  { id: 'climb', task: 'Break the proof: with Kd zero or more, make V rise.' },
  { id: 'sag', task: 'With Kp at 4 or more, make the arm come to rest more than 10° from the target.' },
];

export function met(s: Release): string[] {
  if (!s.released) return [];
  const r = score(run(s));
  return [
    s.period >= 50 && r.rises === 0 && r.miss !== null && Math.abs(r.miss) <= 1 && 'proof',
    s.kd >= 0 && r.rises > 0 && 'climb',
    s.kp >= 4 && r.miss !== null && Math.abs(r.miss) > 10 && Math.abs(r.speed) < 0.05 && 'sag',
  ].filter(Boolean) as string[];
}
