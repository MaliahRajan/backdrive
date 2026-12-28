import { detect } from '../logic/sen-force';

export const tasks = [
  { id: 'false', task: 'Notice the touch once, then change the settings to cause a false alarm.' },
  { id: 'miss', task: 'Average 5 or more readings and miss the touch altogether.' },
  { id: 'quick', task: 'With a threshold of 0.8 N or lower, notice the touch within 80 ms with no false alarm.' },
  { id: 'slow', task: 'Notice the touch within 80 ms, then average so much that noticing takes 150 ms or more.' },
];

/** `history` holds "threshold|window" for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map((s) => {
    const [threshold, window] = s.split('|').map(Number) as [number, number];
    return { threshold, window, ...detect(threshold, window) };
  });
  const done = new Set<string>();
  runs.forEach((r, i) => {
    const before = runs.slice(0, i);
    if (r.kind === 'false' && before.some((b) => b.kind === 'noticed')) done.add('false');
    if (r.kind === 'missed' && r.window >= 5) done.add('miss');
    if (r.kind === 'noticed' && r.threshold <= 0.8 + 1e-9 && r.delay <= 80) done.add('quick');
    if (r.kind === 'noticed' && r.window >= 5 && r.delay >= 150 && before.some((b) => b.kind === 'noticed' && b.delay <= 80)) done.add('slow');
  });
  return tasks.map((t) => t.id).filter((id) => done.has(id));
}
