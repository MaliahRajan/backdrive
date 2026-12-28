import { bent, drive, type Move } from '../logic/wheels';

export interface State { moves: Move[] }
export const DOCK = { x: 0.5, y: 0.3 };
export const SIDE = { x: 0, y: 0.2 };
export const tasks = [
  { id: 'dock', task: 'Finish within 3 cm of the square, facing within 10 degrees of the way you started.' },
  { id: 'side', task: 'Finish within 3 cm of the circle, 20 cm to your left, facing within 10 degrees of the way you started.' },
  { id: 'bent', task: 'Break it: ask for more than a wheel can do and get a curve with the wrong radius.' },
];
export function met({ moves }: State): string[] {
  if (!moves.length) return [];
  const end = drive(moves).at(-1)!;
  const off = Math.abs(Math.atan2(Math.sin(end.heading), Math.cos(end.heading)));
  const at = (p: { x: number; y: number }) => off <= (10 * Math.PI) / 180 && Math.hypot(end.x - p.x, end.y - p.y) <= 0.03;
  return [at(DOCK) && 'dock', at(SIDE) && 'side', moves.some(bent) && 'bent'].filter(Boolean) as string[];
}
