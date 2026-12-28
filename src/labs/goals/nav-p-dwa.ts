import { drive, type Scene } from '../logic/nav-dwa';

export const tasks = [
  { id: 'both', task: 'Reach the doorway goal twice: once with the guide path on and once with it off.' },
  { id: 'trap', task: 'Get stuck at the desk with the guide off, then get out by switching only the guide on.' },
  { id: 'short', task: 'Find a horizon that makes the robot hit something, then reach the goal by changing only the horizon.' },
];
/** A run is recorded as "scene,guided,horizon,goal,clear,speed". */
const cache = new Map<string, ReturnType<typeof drive>>();
export function outcome(run: string) {
  let o = cache.get(run);
  if (!o) {
    const [scene, guided, horizon, goal, clear, speed] = run.split(',');
    o = drive({ scene: scene as Scene, guided: guided === 'true', horizon: Number(horizon), goal: Number(goal), clear: Number(clear), speed: Number(speed) });
    cache.set(run, o);
  }
  return o;
}
export function met(s: { runs: string[] }): string[] {
  const last = s.runs.at(-1);
  if (!last) return [];
  const now = outcome(last).result, p = last.split(',');
  const differsOnlyIn = (r: string, i: number) => r.split(',').every((v, k) => (k === i) !== (v === p[k]));
  const arrivedDoorway = (guided: string) => s.runs.some((r) => r.startsWith(`doorway,${guided},`) && outcome(r).result === 'arrived');
  return [
    arrivedDoorway('true') && arrivedDoorway('false') && 'both',
    p[0] === 'desk' && p[1] === 'true' && now === 'arrived' && s.runs.some((r) => differsOnlyIn(r, 1) && outcome(r).result === 'stuck') && 'trap',
    now === 'arrived' && s.runs.some((r) => differsOnlyIn(r, 2) && outcome(r).result === 'hit something') && 'short',
  ].filter(Boolean) as string[];
}
