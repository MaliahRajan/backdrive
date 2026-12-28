import { fuse, type Settings } from '../logic/sensor-fusion';

export const tasks = [
  { id: 'gyro', task: 'With no position fixes, run the wheels alone, then add the gyro and cut the heading error to under a fifth.' },
  { id: 'liar', task: 'After a gyro run with under 15° of heading error, keep the gyro on and make the error pass 40°.' },
  { id: 'late', task: 'With the gyro and fixes, get under 12 cm, then make only the fixes late and see the error at least double.' },
];

export const encode = (s: Settings) => `${s.gyro ? 1 : 0}|${s.sdWheel}|${s.fixes ? 1 : 0}|${s.delay}`;
export function decode(t: string): Settings {
  const [gyro, sdWheel, fixes, delay] = t.split('|').map(Number);
  return { gyro: gyro === 1, sdWheel: sdWheel!, fixes: fixes === 1, delay: delay! };
}

/** `history` holds one entry for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map(decode).map((s) => ({ ...s, ...fuse(s) }));
  const done = new Set<string>();
  runs.forEach((r, i) => {
    const before = runs.slice(0, i);
    if (r.gyro && !r.fixes && before.some((b) => !b.gyro && !b.fixes && Math.abs(r.heading) < Math.abs(b.heading) / 5)) done.add('gyro');
    if (r.gyro && Math.abs(r.heading) > 40 && before.some((b) => b.gyro && Math.abs(b.heading) < 15)) done.add('liar');
    if (r.gyro && r.fixes && r.delay > 0 && before.some((b) => b.gyro && b.fixes && b.delay === 0 && b.sdWheel === r.sdWheel && b.cm < 12 && r.cm >= 2 * b.cm)) done.add('late');
  });
  return tasks.map((t) => t.id).filter((id) => done.has(id));
}
