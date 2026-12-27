import { cablePull, travelAfterLoss } from '../logic/saturation-safety';

export const tasks = [
  { id: 'stop', task: 'Stop the joint within 10° of the cable coming out.' },
  { id: 'longest', task: 'At 0.3 N·m, find the longest timeout that keeps the travel under 60°.' },
  { id: 'runaway', task: 'Find what breaks it: with the largest last torque, let the joint run away.' },
];
const travel = (ms: number, torque: number) => travelAfterLoss(cablePull(ms / 1000, 1.2, torque));
export function met({ ms, torque }: { ms: number; torque: number }): string[] {
  return [
    ms > 0 && travel(ms, torque) < 10 && 'stop',
    ms > 0 && Math.abs(torque - 0.3) < 1e-9 && travel(ms, torque) < 60 && travel(ms + 20, torque) >= 60 && 'longest',
    ms === 0 && torque >= 0.5 && 'runaway',
  ].filter(Boolean) as string[];
}
