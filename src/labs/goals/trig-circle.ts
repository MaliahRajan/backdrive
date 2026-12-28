import { rad, solve, type Link } from '../logic/trig-circle';

export const tasks = [
  { id: 'half', task: 'Find a second angle, not 30°, whose sine is 0.5.' },
  { id: 'arc', task: 'On a radius of 0.15 m, make the arc from the x axis 0.30 m long, to within 3 mm.' },
  { id: 'atan', task: 'Break it: find a point where atan(y / x) gives the wrong direction.' },
];
export function met(s: Link & { checked: boolean }): string[] {
  if (!s.checked) return [];
  const { arc, wrong } = solve(s);
  return [
    s.angle !== 30 && Math.abs(Math.sin(rad(s.angle)) - 0.5) < 1e-6 && 'half',
    s.radius === 0.15 && Math.abs(arc - 0.3) <= 0.003 && 'arc',
    s.method === 'atan' && wrong && 'atan',
  ].filter(Boolean) as string[];
}
