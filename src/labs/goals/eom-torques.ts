import { move, type Move } from '../logic/eom-arm';

export const tasks = [
  { id: 'decouple', task: 'Gravity off, no speeds: speed up the elbow alone in a pose where the shoulder motor needs no torque at all.' },
  { id: 'velocity', task: 'Gravity off, no accelerations: find a motion that still needs at least 0.05 N·m at the elbow.' },
  { id: 'shortcut', task: 'Break the shortcut model: make an acceleration come out wrong by more than 5 rad/s².' },
];

export function met(s: Move): string[] {
  const r = move(s);
  const still = s.w1 === 0 && s.w2 === 0;
  return [
    s.model === 'full' && !s.gravity && still && s.a1 === 0 && s.a2 !== 0 && Math.abs(r.tau[0]) < 1e-9 && 'decouple',
    s.model === 'full' && !s.gravity && s.a1 === 0 && s.a2 === 0 && Math.abs(r.tau[1]) >= 0.05 && 'velocity',
    s.model === 'shortcut' && Math.max(Math.abs(r.got[0] - s.a1), Math.abs(r.got[1] - s.a2)) > 5 && 'shortcut',
  ].filter(Boolean) as string[];
}
