import { solve, type Move } from '../logic/singular';

export type State = Move & { ran: boolean };
export const tasks = [
  { id: 'over', task: 'Break it: with the exact method, ask for a move that needs more than 3 rad/s from a joint.' },
  { id: 'side', task: 'With the elbow at 5 degrees or less, and the exact method, move the hand at 0.1 m/s or more within the motor limit.' },
  { id: 'damped', task: 'With the elbow at 5 degrees or less, pull in or push out at 0.1 m/s or more using damping, and stay within the motor limit.' },
];
export function met(s: State): string[] {
  if (!s.ran) return [];
  const r = solve(s);
  const near = s.t2 <= 5;
  const fast = s.speed >= 0.1 - 1e-9;
  return [
    s.method === 'exact' && r.joints !== null && r.over && 'over',
    near && fast && s.method === 'exact' && r.joints !== null && !r.over && 'side',
    near && fast && s.method === 'damped' && (s.dir === 0 || s.dir === 180) && r.joints !== null && !r.over && r.top > 1e-6 && 'damped',
  ].filter(Boolean) as string[];
}
