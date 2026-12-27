import { measures, planner, run } from '../logic/mpc';

export const tasks = [
  { id: 'speed', task: 'Obey a speed limit of 1.5 rad/s or lower and still settle.' },
  { id: 'blind', task: 'Find what breaks it: a horizon so short that overshoot passes 5%.' },
  { id: 'design', task: 'Design challenge: torque limit 0.2 N·m, horizon 15 steps or fewer, overshoot under 2% and settled.' },
];
export function met({ n, torque, speed }: { n: number; torque: number; speed: number }): string[] {
  const m = measures(run({ plan: planner({ N: n, torque, speed }), torque }));
  return [
    speed <= 1.5 && m.settle !== undefined && m.topSpeed <= speed + 0.01 && 'speed',
    m.overshoot > 5 && 'blind',
    Math.abs(torque - 0.2) < 1e-9 && n <= 15 && m.overshoot < 2 && m.settle !== undefined && 'design',
  ].filter(Boolean) as string[];
}
