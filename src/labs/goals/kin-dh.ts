import { dhFrame, frameMiss, type Frame, type Row } from '../logic/kin-arm';

export type Target = 'A' | 'B' | 'C' | 'D';
export const targets: Record<Target, Frame> = {
  A: dhFrame({ alpha: 90, a: 20, d: 0, theta: 0 }),
  B: dhFrame({ alpha: 0, a: 10, d: 15, theta: 60 }),
  C: dhFrame({ alpha: -90, a: 10, d: 10, theta: -30 }),
  // Moved 10 cm along y and not turned at all: no row of four numbers makes this.
  D: { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], p: [0, 10, 0] },
};
export interface Guess extends Row { target: Target; checked: boolean }
export const tasks = [
  { id: 'a', task: 'Match frame A exactly, then press Check.' },
  { id: 'b', task: 'Match frame B exactly.' },
  { id: 'c', task: 'Match frame C exactly.' },
  { id: 'd', task: 'Find the limit: put your origin on the origin of frame D, and see what stays wrong.' },
];
export function met(s: Guess): string[] {
  if (!s.checked) return [];
  const { gap, angle } = frameMiss(dhFrame(s), targets[s.target]);
  const on = gap < 0.1;
  const exact = on && angle < 1;
  return [exact && s.target === 'A' && 'a', exact && s.target === 'B' && 'b', exact && s.target === 'C' && 'c', on && s.target === 'D' && 'd'].filter(Boolean) as string[];
}
