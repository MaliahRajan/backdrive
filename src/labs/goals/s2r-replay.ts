import { miss, REAL, replay, SIM, type Motion } from '../logic/s2r';

export const tasks = [
  { id: 'hidden', task: 'Leave the simulator untouched and replay the quick motion both ways: with feedback and without.' },
  { id: 'fooled', task: 'Find settings that miss by under 1° on the slow motion but by over 3° on the new one. Hint: tune on the slow motion first, then try the new one.' },
  { id: 'match', task: 'Bring the miss on the new motion, without feedback, under 2°.' },
];
/** `runs` lists the replays made with the present settings, as "motion:loop". */
export interface State { delay: number; scale: number; friction: number; runs: string[] }
export function score({ delay, scale, friction }: State, motion: Motion, closed: boolean) {
  return miss(replay(REAL, motion, closed), replay({ ...SIM, delay, scale, friction }, motion, closed));
}
export function met(s: State): string[] {
  const done = (key: string) => s.runs.includes(key);
  const untouched = s.delay === 0 && s.scale === 1 && s.friction === 0;
  return [
    untouched && done('quick:open') && done('quick:closed') && 'hidden',
    done('slow:open') && done('new:open') && score(s, 'slow', false) < 1 && score(s, 'new', false) > 3 && 'fooled',
    done('new:open') && score(s, 'new', false) < 2 && 'match',
  ].filter(Boolean) as string[];
}
