import { armOf, scoreGrasp, type Grasp } from '../logic/grasp-detect';

export const tasks = [
  { id: 'collide', task: 'Score a grasp that would put a finger down on top of an object.' },
  { id: 'better', task: 'Score a grasp that holds but gets under 0.50. Then find one with 0.70 or more.' },
  { id: 'arms', task: 'Hold the L by its upright arm, and also by its flat arm.' },
];
/** `weak` and `arms` record earlier presses of Score. */
export interface DetectState extends Grasp { pressed: boolean; weak: boolean; arms: string[] }
export function met(s: DetectState): string[] {
  if (!s.pressed) return [];
  const g = scoreGrasp(s), arm = armOf(g);
  return [
    g.verdict === 'finger lands on object' && 'collide',
    s.weak && g.verdict === 'holds' && g.score >= 0.7 - 1e-9 && 'better',
    arm !== null && s.arms.some((a) => a !== arm) && 'arms',
  ].filter(Boolean) as string[];
}
