import { MOTOR, settledRise, steady } from '../logic/dc-motor';

export const tasks = [
  { id: 'stall', task: 'Stall the motor: power on, shaft still.' },
  { id: 'back', task: 'Keep pushing forwards while the load drives the motor backwards.' },
  { id: 'cook', task: 'Find what breaks it: a load that would overheat the windings.' },
];
export function met({ duty, load }: { duty: number; load: number }): string[] {
  const { amps, speed } = steady((duty / 100) * MOTOR.SUPPLY, load / 1000);
  return [duty !== 0 && Math.abs(speed) < 0.5 && 'stall', duty > 0 && speed < -0.5 && 'back', settledRise(amps) > MOTOR.LIMIT && 'cook'].filter(Boolean) as string[];
}
