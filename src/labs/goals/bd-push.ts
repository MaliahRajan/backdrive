import { push, SMALL, WIDE } from '../logic/backdrivability';

export const tasks = [
  { id: 'soft', task: 'With the small motor, get the push torque under 0.25 N·m.' },
  { id: 'design', task: 'Design challenge: ratio 6 or more, 2 rad/s and 10 rad/s² or more, push torque under 0.3 N·m.' },
  { id: 'lock', task: 'Find what breaks it: a gearbox you cannot push at all.' },
];
export function met(s: { motor: 'small' | 'wide'; shorted: boolean; n: number; eta: number; speed: number; accel: number }): string[] {
  const { total } = push({ ...(s.motor === 'wide' ? WIDE : SMALL), N: s.n, eta: s.eta / 100 }, s.speed, s.accel, s.shorted);
  return [
    s.motor === 'small' && total < 0.25 && 'soft',
    s.n >= 6 && s.speed >= 2 && s.accel >= 10 && total < 0.3 && 'design',
    !Number.isFinite(total) && 'lock',
  ].filter(Boolean) as string[];
}
