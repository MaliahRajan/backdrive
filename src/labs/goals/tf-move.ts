import { apply, place } from '../logic/transforms';

export interface Move { angle: number; x: number; y: number; shiftFirst: boolean }
/** Where the part's corner and tip must land, in cm. */
export const CORNER = { x: 8, y: 6 };
export const TIP = { x: 8, y: 16 };
export const ends = ({ angle, x, y, shiftFirst }: Move) => {
  const T = place(angle, x, y, shiftFirst);
  return { corner: apply(T, { x: 0, y: 0 }), tip: apply(T, { x: 10, y: 0 }) };
};
const near = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y) < 0.2;
const onTarget = (m: Move) => near(ends(m).corner, CORNER) && near(ends(m).tip, TIP);
export const apart = (m: Move) => {
  const a = ends({ ...m, shiftFirst: false }).corner, b = ends({ ...m, shiftFirst: true }).corner;
  return Math.hypot(a.x - b.x, a.y - b.y);
};
export const tasks = [
  { id: 'land', task: 'With "turn, then shift", put the corner on the square and the tip on the ring.' },
  { id: 'other', task: 'Do it again with "shift, then turn". The shift numbers must be different.' },
  { id: 'apart', task: 'Make the order matter badly: the two orders put the corner 15 cm or more apart.' },
  { id: 'agree', task: 'Find a turn of 90° or more, either way, where both orders give the same answer.' },
];
export function met(m: Move): string[] {
  return [
    !m.shiftFirst && onTarget(m) && 'land',
    m.shiftFirst && onTarget(m) && 'other',
    apart(m) >= 15 - 1e-9 && 'apart',
    Math.abs(m.angle) >= 90 && apart(m) < 1e-6 && 'agree',
  ].filter(Boolean) as string[];
}
