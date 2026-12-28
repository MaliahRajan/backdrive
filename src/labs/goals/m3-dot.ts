import { push, type Push } from '../logic/m3-maths';

export const tasks = [
  { id: 'dead', task: 'Find a push of 8 N or more that gives no torque at all. It is the push that turns nothing.' },
  { id: 'most', task: 'With a push of exactly 5 N at 20 cm, get the largest anticlockwise torque there is.' },
  { id: 'short', task: 'Make 1.0 N·m anticlockwise again, but with the push applied 10 cm or less along the link.' },
  { id: 'clock', task: 'Make exactly 0.6 N·m clockwise with a push whose dot product with the link is zero.' },
];
export function met(s: Push): string[] {
  const p = push(s);
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  return [
    p.size >= 8 - 1e-9 && near(p.torque, 0) && 'dead',
    near(p.size, 5) && s.d === 20 && near(p.torque, 1) && 'most',
    s.d <= 10 && near(p.torque, 1) && 'short',
    near(p.torque, -0.6) && near(p.dot, 0) && 'clock',
  ].filter(Boolean) as string[];
}
