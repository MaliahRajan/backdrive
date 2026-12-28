import { run, type Setting } from '../logic/net-detect';

export const tasks = [
  { id: 'touching', task: 'In the picture of two touching balls, report both balls and nothing else.' },
  { id: 'merged', task: 'Run a setting where the clean-up step throws away a real ball: overlap limit 0.1 or lower, with a ball missed.' },
  { id: 'dim', task: 'In the picture with the dim ball, find both balls with no extra boxes.' },
];
export function met(s: Setting): string[] {
  if (!s.ran) return [];
  const r = run(s);
  const clean = r.misses === 0 && r.extras === 0;
  return [s.scene === 'touching' && clean && 'touching', s.limit <= 0.1 && r.misses > 0 && s.scene === 'touching' && 'merged', s.scene === 'dim' && clean && 'dim'].filter(Boolean) as string[];
}
