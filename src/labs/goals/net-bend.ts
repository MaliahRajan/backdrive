import { allRight, type Bend } from '../logic/net-basics';

export const tasks = [
  { id: 'one', task: 'With the bend on, answer yes for exactly one sensor, get all four cases right and press Test.' },
  { id: 'flat', task: 'Take settings that solve that job, switch the bend off, press Test and watch them fail.' },
  { id: 'and', task: 'With the bend on, make the network say yes only when both sensors are on, then press Test.' },
];
export function met(s: Bend): string[] {
  if (!s.tested) return [];
  const solves = allRight({ ...s, bend: true });
  return [s.bend && s.job === 'one' && solves && 'one', !s.bend && s.job === 'one' && solves && 'flat', s.bend && s.job === 'and' && solves && 'and'].filter(Boolean) as string[];
}
