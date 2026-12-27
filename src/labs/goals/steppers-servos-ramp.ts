import { lostSteps, simulate } from '../logic/steppers-servos';

export const tasks = [
  { id: 'fast', task: 'Reach 4 rad/s or more without losing a step.' },
  { id: 'rescue', task: 'A sudden start at 3 rad/s loses steps. Make 3 rad/s safe with a ramp.' },
  { id: 'lose', task: 'Find what breaks it: the slowest sudden start that loses steps.' },
];
const lost = (speed: number, accel: number) => lostSteps(simulate(speed, accel || undefined, 8));
export function met({ speed, accel }: { speed: number; accel: number }): string[] {
  const reachable = accel ? Math.min(speed, Math.sqrt(accel * 2 * Math.PI)) : speed;
  const slip = lost(reachable, accel);
  return [
    speed >= 4 && reachable === speed && !slip && 'fast',
    speed === 3 && accel > 0 && reachable === speed && !slip && 'rescue',
    !accel && slip !== 0 && lost(speed - 0.5, 0) === 0 && 'lose',
  ].filter(Boolean) as string[];
}
