import { geared } from '../logic/choosing-motor';

export const tasks = [
  { id: 'heavy', task: 'Find a gearing that passes all three checks, and stays cool, with 1 kg or more.' },
  { id: 'rotor', task: 'Gear it so high that the rotor’s inertia outweighs the load’s.' },
  { id: 'slow', task: 'Find what breaks it: a gearing that fails on speed alone.' },
];
export function met({ mass, length, time, n }: { mass: number; length: number; time: number; n: number }): string[] {
  const d = geared(n, mass, length, time);
  const failed = Object.entries(d.ok).filter(([, ok]) => !ok).map(([k]) => k);
  return [mass >= 1 && !failed.length && d.temp < 125 && 'heavy', d.rotorShare > 1 && 'rotor', failed.join() === 'speed' && 'slow'].filter(Boolean) as string[];
}
