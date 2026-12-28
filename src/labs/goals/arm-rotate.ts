import { length, rotate, sub } from '../logic/arm';

export interface Turned { angle: number; bx: number; by: number; wrong: boolean }
export const MARK = { x: 6, y: 8 };
export const tasks = [
  { id: 'mark', task: 'Using the correct matrix, carry the point (10, 0) onto the mark at (6, 8), within 2 mm.' },
  { id: 'catch', task: 'Switch to the swapped-sign matrix and catch it: make it miss the correct answer by 10 cm or more.' },
  { id: 'hide', task: 'Find a turn other than 0° where the swapped-sign matrix gets a point away from the origin right, so a test there would miss the bug.' },
];
export function met({ angle, bx, by, wrong }: Turned): string[] {
  const p = { x: bx, y: by };
  const miss = length(sub(rotate(angle, p, wrong), rotate(angle, p)));
  return [
    !wrong && bx === 10 && by === 0 && length(sub(rotate(angle, p), MARK)) < 0.2 && 'mark',
    wrong && miss >= 10 - 1e-9 && 'catch',
    wrong && angle !== 0 && length(p) > 0 && miss < 0.01 && 'hide',
  ].filter(Boolean) as string[];
}
