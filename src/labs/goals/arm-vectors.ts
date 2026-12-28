import { CUP, HAND, sub, type Step } from '../logic/arm';

export const tasks = [
  { id: 'cup', task: 'With the scale at 1, choose the step arrow that puts the hand on the cup.' },
  { id: 'half', task: 'Keep that arrow and use the scale to stop the hand exactly halfway.' },
  { id: 'five', task: 'With the scale at 1, move exactly 5 cm straight towards the cup.' },
  { id: 'wrong', task: 'Make the classic mistake: subtract the wrong way round (hand minus cup) at scale 1.' },
];
export function met({ dx, dy, k }: Step): string[] {
  const d = sub(CUP, HAND);
  const is = (x: number, y: number) => dx === x && dy === y;
  return [k === 1 && is(d.x, d.y) && 'cup', k === 0.5 && is(d.x, d.y) && 'half', k === 1 && is(d.x / 2, d.y / 2) && 'five', k === 1 && is(-d.x, -d.y) && 'wrong'].filter(Boolean) as string[];
}
