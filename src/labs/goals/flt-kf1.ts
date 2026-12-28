import { run } from '../logic/flt-kf1';

export const tasks = [
  { id: 'quiet', task: 'With no wheel slip, run a setting whose typical error is 3 cm or more, then tune it below 2 cm.' },
  { id: 'stubborn', task: 'With the wheels slipping, make the filter ignore its sensor until it is 35 cm or more wrong.' },
  { id: 'recover', task: 'After that failure, keep the wheels slipping and tune the filter so that it is never 10 cm wrong.' },
];

export interface Setting { procSd: number; sensorSd: number; slip: boolean }
export const encode = (s: Setting) => [s.procSd, s.sensorSd, s.slip ? 1 : 0].join('|');
export function decode(t: string): Setting {
  const [procSd, sensorSd, slip] = t.split('|').map(Number);
  return { procSd: procSd!, sensorSd: sensorSd!, slip: slip === 1 };
}

/** `history` holds one entry for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map(decode).map((s) => ({ slip: s.slip, ...run(s) }));
  const done = new Set<string>();
  const calm = runs.filter((r) => !r.slip);
  if (calm.some((r, i) => r.rms < 2 && calm.slice(0, i).some((b) => b.rms >= 3))) done.add('quiet');
  const slip = runs.filter((r) => r.slip);
  if (slip.some((r) => r.worst >= 35)) done.add('stubborn');
  if (slip.some((r, i) => r.worst < 10 && slip.slice(0, i).some((b) => b.worst >= 35))) done.add('recover');
  return tasks.map((t) => t.id).filter((id) => done.has(id));
}
