import { run, type Run } from '../logic/flt-comp';

export const tasks = [
  { id: 'push', task: 'With the push on and no gyro bias, run one setting that ends up more than 15° wrong at its worst, and one that never gets 10° wrong.' },
  { id: 'drift', task: 'With no push and the gyro biased, make the filter end 5° or more wrong. Then run the same τ with no bias to see the cause.' },
  { id: 'both', task: 'With the bias and the push both on, fail first, then keep the worst error under 13° and the final error under 6°.' },
];

export const encode = (r: Run) => [r.tau, r.bias, r.push ? 1 : 0].join('|');
export function decode(s: string): Run {
  const [tau, bias, push] = s.split('|').map(Number);
  return { tau: tau!, bias: bias!, push: push === 1 };
}

/** `history` holds one entry for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map(decode).map((s) => ({ ...s, ...run(s) }));
  const done = new Set<string>();
  const pushed = runs.filter((r) => r.push && r.bias === 0);
  if (pushed.some((r) => r.worst > 15) && pushed.some((r) => r.worst < 10)) done.add('push');
  const calm = runs.filter((r) => !r.push);
  if (calm.some((r) => r.bias > 0 && r.end >= 4.95 && calm.some((c) => c.bias === 0 && c.tau === r.tau))) done.add('drift');
  const hard = runs.filter((r) => r.push && r.bias > 0);
  const good = (r: (typeof hard)[number]) => r.worst < 13 && r.end < 6;
  if (hard.some((r, i) => good(r) && hard.slice(0, i).some((b) => !good(b)))) done.add('both');
  return tasks.map((t) => t.id).filter((id) => done.has(id));
}
