import { replay, type Trial } from '../logic/particle-filter';

export const tasks = [
  { id: 'find', task: 'With 100 particles or more, drive and look until at least 80% of them are within 0.5 m of the robot.' },
  { id: 'lost', task: 'With no fresh particles, find the robot (80%), move it by hand, drive on 15 steps and see fewer than 20% near it.' },
  { id: 'rescue', task: 'With 5% fresh particles, get 60% near the robot, move it by hand, then drive until 60% are near it again.' },
];

/** The state after the last button press: the settings and everything that has happened since the start. */
export function met({ n, fresh, actions }: Trial): string[] {
  const done: string[] = [];
  if (!actions) return done;
  const { shares, share } = replay({ n, fresh, actions });
  if (n >= 100 && !actions.includes('K') && share >= 0.8) done.push('find');
  const k = actions.indexOf('K');
  if (k > 0) {
    const before = Math.max(0, ...shares.slice(0, k));
    const after = actions.slice(k + 1).replaceAll('K', '').length;
    if (fresh === 0 && before >= 0.8 && after >= 15 && share < 0.2) done.push('lost');
    // The share must have fallen after the move before it can be won back.
    if (fresh > 0 && before >= 0.6 && shares[k]! < 0.3 && share >= 0.6 && actions.at(-1) === 'S') done.push('rescue');
  }
  return done;
}
