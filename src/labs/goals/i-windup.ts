import { simulate, type AntiWindup } from '../logic/integral';

export const tasks = [
  { id: 'jump', task: 'Find what breaks it: with no anti-windup, make the arm fly 140° or more above level.' },
  { id: 'clamp', task: 'With anti-windup on, survive a 4 s hold and stay under 10° above level.' },
  { id: 'short', task: 'With no anti-windup, hold so briefly that the arm stays under 30° above level.' },
];
export function met({ mode, held, limit }: { mode: AntiWindup; held: number; limit: number }): string[] {
  const trace = simulate({ kp: 5, ki: 4, seconds: 9, held, limit, mode, block: -Math.PI / 6 });
  const peak = (Math.max(...trace.map((p) => p.angle)) * 180) / Math.PI;
  return [mode === 'none' && peak >= 140 && 'jump', mode !== 'none' && held === 4 && peak < 10 && 'clamp', mode === 'none' && peak < 30 && 'short'].filter(Boolean) as string[];
}
