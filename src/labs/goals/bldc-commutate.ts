import { drive } from '../logic/brushless-motor';

export const tasks = [
  { id: 'dip', task: 'In six-step, find a rotor angle where torque dips below 0.87 of full.' },
  { id: 'half', task: 'In FOC, find the angle error that halves the torque.' },
  { id: 'reverse', task: 'Find what breaks it: an angle error that makes FOC push backwards.' },
];
export function met({ mode, rotor, off }: { mode: 'six' | 'foc'; rotor: number; off: number }): string[] {
  const { torque } = drive(mode, rotor, off);
  return [mode === 'six' && torque < 0.87 && 'dip', mode === 'foc' && Math.abs(torque - 0.5) < 0.01 && 'half', mode === 'foc' && torque < -0.01 && 'reverse'].filter(Boolean) as string[];
}
