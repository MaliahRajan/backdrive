import { balance, eigenvalues, isStable } from '../logic/state-space';

export const tasks = [
  { id: 'gentle', task: 'Balance the arm with a peak torque under 0.5 N·m.' },
  { id: 'fall', task: 'Find what breaks it: gains that let the arm fall.' },
  { id: 'design', task: 'Design challenge: no swinging, both eigenvalues at −5 or faster, peak torque under 1 N·m.' },
];
export function met({ k1, k2, limit }: { k1: number; k2: number; limit: number }): string[] {
  const values = eigenvalues(k1, k2);
  const run = balance(k1, k2, 10, limit);
  const stands = !run.fell && isStable(values);
  return [
    stands && run.peak < 0.5 && 'gentle',
    run.fell && 'fall',
    stands && values.every((v) => v.im === 0 && v.re <= -5) && run.peak < 1 && 'design',
  ].filter(Boolean) as string[];
}
