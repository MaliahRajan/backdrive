import { lift } from '../logic/gearing-torque';

export const tasks = [
  { id: 'quick', task: 'Lift the arm to 1 rad in under 0.3 s.' },
  { id: 'slow', task: 'Gear it so high that the lift takes more than 1 s.' },
  { id: 'stuck', task: 'Find what breaks it: a gearbox that cannot lift the arm.' },
];
export function met({ n, eta, j }: { n: number; eta: number; j: number }): string[] {
  const { seconds } = lift(n, eta, j * 1e-6);
  return [seconds !== null && seconds < 0.3 && 'quick', seconds !== null && seconds > 1 && 'slow', seconds === null && 'stuck'].filter(Boolean) as string[];
}
