import { FOOT, report, type Method } from '../logic/bal-wbc';

/** Target in cm, ahead of and above the ankle. */
export interface Reach { x: number; z: number; method: Method; weight: number; ran: boolean }

export const tasks = [
  { id: 'reach', task: 'With balance first, put the hand within 1 cm of a target 30 cm or more ahead.' },
  { id: 'tip', task: 'Break it: make the weighted sum, which does try to balance, tip the robot.' },
  { id: 'short', task: 'With balance first, find a target that the hand misses by 5 cm or more while the robot stays balanced.' },
];

export function met(r: Reach): string[] {
  if (!r.ran) return [];
  const { miss, com } = report([r.x / 100, r.z / 100], r.method, r.weight);
  return [
    r.method === 'priority' && r.x >= 30 && miss <= 1 && Math.abs(com) <= 100 * FOOT && 'reach',
    r.method === 'weighted' && Math.abs(com) > 100 * FOOT && 'tip',
    r.method === 'priority' && miss >= 5 && Math.abs(com) <= 100 * FOOT && 'short',
  ].filter(Boolean) as string[];
}
