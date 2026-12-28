import { fit, miss, TRUE, type Motion } from '../logic/eom-sysid';

/** The last recording fitted, whether it was then tested, and whether a lively recording was fitted earlier. */
export interface Study { motion: Motion; w: number; fitted: boolean; tested: boolean; richSeen: boolean }

export const tasks = [
  { id: 'good', task: 'Record and fit so that all four numbers are within 5% of the true ones.' },
  { id: 'blur', task: 'With the lively motion, make the fitted gravity number more than 10% wrong.' },
  { id: 'fooled', task: 'After a lively fit, find a motion whose fit matches its own recording within 0.005 N·m yet misses a new motion by over 0.2 N·m.' },
];

export function met(s: Study): string[] {
  if (!s.fitted) return [];
  const p = fit(s.motion, s.w);
  return [
    p.every((x, i) => Math.abs(x / TRUE[i]! - 1) <= 0.05) && 'good',
    s.motion === 'rich' && Math.abs(p[3]! / TRUE[3] - 1) > 0.1 && 'blur',
    s.tested && s.richSeen && s.motion !== 'rich' && miss(p, s.motion, s.w) < 0.005 && miss(p, 'new') > 0.2 && 'fooled',
  ].filter(Boolean) as string[];
}
