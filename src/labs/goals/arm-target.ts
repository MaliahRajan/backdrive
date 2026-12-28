import { clamped, forward, inverse, length, sub } from '../logic/arm';

export interface Ask { x: number; y: number; elbow: 'up' | 'down'; clamp: boolean }
export const tasks = [
  { id: 'square', task: 'Find a target above the table that needs the elbow bent exactly 90°.' },
  { id: 'table', task: 'Find a target above the table that elbow down can only reach by going through the table.' },
  { id: 'clamp', task: 'Break it: with clamping on, make the hand finish 5 cm or more from where you asked.' },
  { id: 'near', task: 'With refusing on, find a target that is refused for being too close.' },
];
export function solve({ x, y, elbow, clamp }: Ask) {
  const bend = elbow === 'up' ? -1 : 1;
  const exact = inverse({ x, y }, bend);
  const angles = exact ?? (clamp ? clamped({ x, y }, bend) : null);
  const arm = angles && forward(angles.t1, angles.t2);
  return { reachable: exact !== null, angles, arm, miss: arm ? length(sub(arm.hand, { x, y })) : null };
}
export function met(a: Ask): string[] {
  const s = solve(a);
  return [
    a.y > 0 && s.reachable && Math.abs(Math.abs(s.angles!.t2) - 90) < 0.01 && 'square',
    a.y > 0 && a.elbow === 'down' && s.reachable && s.arm!.elbow.y < -0.01 && 'table',
    a.clamp && !s.reachable && s.miss! >= 5 && 'clamp',
    !a.clamp && !s.reachable && Math.hypot(a.x, a.y) < 5 && 'near',
  ].filter(Boolean) as string[];
}
