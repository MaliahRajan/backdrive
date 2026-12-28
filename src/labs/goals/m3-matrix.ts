import { det, type M2 } from '../logic/m3-maths';

export type Grid = M2 & { shape: 'plain' | 'slanted' };
export const tasks = [
  { id: 'turn', task: 'From the upright F, turn it a quarter turn anticlockwise about the dot.' },
  { id: 'mirror', task: 'From the upright F, make its mirror image, left for right, at the same size.' },
  { id: 'undo', task: 'Choose the slanted F and find the matrix that stands it upright again.' },
  { id: 'flat', task: 'Break it: with all four numbers different from zero, squash the F flat onto a line.' },
];
export function met(s: Grid): string[] {
  const is = (a: number, b: number, c: number, d: number) => s.a === a && s.b === b && s.c === c && s.d === d;
  return [
    s.shape === 'plain' && is(0, -1, 1, 0) && 'turn',
    s.shape === 'plain' && is(-1, 0, 0, 1) && 'mirror',
    s.shape === 'slanted' && is(1, -1, 0, 1) && 'undo',
    s.a !== 0 && s.b !== 0 && s.c !== 0 && s.d !== 0 && Math.abs(det(s)) < 1e-9 && 'flat',
  ].filter(Boolean) as string[];
}
