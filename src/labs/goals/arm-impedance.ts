import { touch, type Touch } from '../logic/arm-impedance';

export const tasks = [
  { id: 'gentle', task: 'With one stiffness, damping and depth, end between 2 and 8 N with the table 5 mm high and again with it 5 mm low.' },
  { id: 'bump', task: 'Make a run whose final force is at least 2 N and whose highest force is more than twice the final one.' },
  { id: 'shake', task: 'With the 10 ms delay on, find settings that are still shaking after 2 seconds.' },
];
export interface ImpedanceState extends Touch { run: boolean; previous: Touch | null }
const ok = (s: Touch) => { const r = touch(s); return !r.shaking && r.final >= 2 && r.final <= 8; };
export function met(s: ImpedanceState): string[] {
  if (!s.run) return [];
  const r = touch(s), p = s.previous;
  const pair = p !== null && p.stiffness === s.stiffness && p.ratio === s.ratio && p.depth === s.depth && p.rise * s.rise === -25;
  return [
    pair && ok(s) && ok(p) && 'gentle',
    !r.shaking && r.final >= 2 && r.peak > 2 * r.final && 'bump',
    s.delay === 10 && r.shaking && 'shake',
  ].filter(Boolean) as string[];
}
