import { overshoot, simulate } from '../logic/control';

export const tasks = [
  { id: 'calm', task: 'Keep the overshoot under 5%.' },
  { id: 'stiff', task: 'Keep it under 5% with Kp at 6 or more.' },
  { id: 'wild', task: 'Find what breaks it: overshoot more than 80%.' },
];
export function met({ kp, friction }: { kp: number; friction: number }): string[] {
  const over = overshoot(simulate({ kp, friction, target: 0.5, seconds: 2 }), 0.5);
  return [over < 0.05 && 'calm', over < 0.05 && kp >= 6 && 'stiff', over > 0.8 && 'wild'].filter(Boolean) as string[];
}
