import { fused } from '../logic/electronics';

export const tasks = [
  { id: 'nuisance', task: 'Fit a fuse that blows while nothing is wrong.' },
  { id: 'cook', task: 'Cause a fault the fuse misses, so that the wire overheats.' },
  { id: 'right', task: 'Fit the right fuse to three new robots in a row.' },
];
export const EVENTS = { run: 4.06, motor: 12, short: 100 } as const;
export function met(s: { fuse: number; wire: number; event: string; streak: number }): string[] {
  const amps = EVENTS[s.event as keyof typeof EVENTS];
  const result = amps === undefined ? '' : fused(amps, s.fuse, s.wire);
  return [s.event === 'run' && result === 'blows' && 'nuisance', s.event !== 'run' && result === 'hot' && 'cook', s.streak >= 3 && 'right'].filter(Boolean) as string[];
}
