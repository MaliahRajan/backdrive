import { lqrGain, runGain } from '../logic/lqr';

export const tasks = [
  { id: 'gentle', task: 'Keep the peak torque under 0.6 N·m and end within 0.02 rad.' },
  { id: 'greedy', task: 'Find what breaks it: get a peak torque over ten times what you called acceptable.' },
  { id: 'design', task: 'Design challenge: inside 0.02 rad by 0.6 s and staying there, peak torque 2 N·m at most, past the target by 0.025 rad at most.' },
];
export function met({ angle, speed, torque }: { angle: number; speed: number; torque: number }): string[] {
  const trace = runGain(lqrGain(angle, speed, torque), { seconds: 2 });
  const peak = Math.max(...trace.map((p) => Math.abs(p.torque)));
  const outside = trace.findLast((p) => Math.abs(p.error) > 0.02)?.t ?? 0;
  return [
    peak < 0.6 && Math.abs(trace.at(-1)!.error) < 0.02 && 'gentle',
    peak > 10 * torque && 'greedy',
    outside <= 0.6 && peak <= 2 && Math.max(...trace.map((p) => p.error)) <= 0.025 && 'design',
  ].filter(Boolean) as string[];
}
