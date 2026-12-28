import { decode, take } from '../logic/sen-noise';

export const tasks = [
  { id: 'average', task: 'Take one reading, then average 25 or more and get within 0.2 cm of the wall (no wild echoes, no offset).' },
  { id: 'wreck', task: 'Make the mean miss by 3 cm or more.' },
  { id: 'rescue', task: 'After that, with wild echoes on, no offset and at least as many readings, get within 0.5 cm (if it still misses, take more).' },
  { id: 'bias', task: 'Average all 50 readings with no wild echoes and still miss by 1.5 cm or more.' },
];

/** `history` holds one entry for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map(decode).map((t) => ({ ...t, miss: Math.abs(take(t).error) }));
  const done = new Set<string>();
  runs.forEach((r, i) => {
    const before = runs.slice(0, i);
    if (r.method === 'mean' && r.n >= 25 && !r.outliers && !r.bias && r.miss <= 0.2 && before.some((b) => b.method === 'one')) done.add('average');
    if (r.method === 'mean' && r.outliers && r.miss >= 3) done.add('wreck');
    if (r.method !== 'one' && r.outliers && !r.bias && r.miss <= 0.5 && before.some((b) => b.method === 'mean' && b.outliers && r.n >= b.n && b.miss >= 3)) done.add('rescue');
    if (r.method === 'mean' && r.n === 50 && !r.outliers && r.miss >= 1.5) done.add('bias');
  });
  return tasks.map((t) => t.id).filter((id) => done.has(id));
}
