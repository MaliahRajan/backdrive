import { run } from '../logic/flt-kfn';

export const tasks = [
  { id: 'calm', task: 'With no braking, run a setting whose typical speed error is 1.5 cm/s or more, then tune it below 0.7 cm/s.' },
  { id: 'lag', task: 'Make the robot brake, and make the filter still report 5 cm/s or more two seconds after it has stopped.' },
  { id: 'react', task: 'After that failure, tune the braking run: speed within 2 cm/s two seconds after the stop, position never 9 cm out.' },
];

export interface Setting { accelSd: number; brake: boolean }
export const encode = (s: Setting) => `${s.accelSd}|${s.brake ? 1 : 0}`;
export function decode(t: string): Setting {
  const [accelSd, brake] = t.split('|').map(Number);
  return { accelSd: accelSd!, brake: brake === 1 };
}

/** `history` holds one entry for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map(decode).map((s) => ({ brake: s.brake, ...run(s) }));
  const done = new Set<string>();
  const calm = runs.filter((r) => !r.brake);
  if (calm.some((r, i) => r.rms < 0.7 && calm.slice(0, i).some((b) => b.rms >= 1.5))) done.add('calm');
  const braking = runs.filter((r) => r.brake);
  if (braking.some((r) => r.at12 >= 5)) done.add('lag');
  if (braking.some((r, i) => Math.abs(r.at12) < 2 && r.worst < 9 && braking.slice(0, i).some((b) => b.at12 >= 5))) done.add('react');
  return tasks.map((t) => t.id).filter((id) => done.has(id));
}
