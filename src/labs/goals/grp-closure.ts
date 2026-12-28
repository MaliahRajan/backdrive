import { closes } from '../logic/grasp';

export const tasks = [
  { id: 'crooked', task: 'Make a grasp fail on the straight-sided block (taper 0) with both fingers moved off height 0.' },
  { id: 'offset', task: 'Hold the straight-sided block with one finger at least 20 mm higher than the other.' },
  { id: 'taper', task: 'Fail on a block tapered 15° or more, then hold that same taper.' },
];
export interface ClosureState { taper: number; hl: number; hr: number; mu: number; pressed: boolean; failed: string[] }
export function met(s: ClosureState): string[] {
  if (!s.pressed) return [];
  const ok = closes(s.taper, s.hl, s.hr, s.mu);
  return [
    s.taper === 0 && !ok && s.hl !== 0 && s.hr !== 0 && 'crooked',
    s.taper === 0 && ok && Math.abs(s.hl - s.hr) >= 20 && 'offset',
    s.taper >= 15 && ok && s.failed.includes(String(s.taper)) && 'taper',
  ].filter(Boolean) as string[];
}
