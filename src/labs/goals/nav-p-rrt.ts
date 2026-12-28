import { reallyClear, routeLength, rrt, type Settings } from '../logic/nav-rrt';

export const tasks = [
  { id: 'two', task: 'Get routes that miss every wall from two different seeds, and compare their lengths.' },
  { id: 'luck', task: 'Keep step, tries and spacing the same. Find one seed that gets through and one that does not.' },
  { id: 'wall', task: 'Break it: make the planner hand you a route that goes through a wall.' },
];
/** A run is recorded as "step,tries,spacing,seed". */
const cache = new Map<string, { found: boolean; honest: boolean; length: number }>();
export function outcome(run: string) {
  let o = cache.get(run);
  if (!o) {
    const [step, tries, spacing, seed] = run.split(',').map(Number) as [number, number, number, number];
    const { route } = rrt({ step, tries, spacing, seed } satisfies Settings);
    o = { found: !!route, honest: !!route && reallyClear(route), length: route ? routeLength(route) : 0 };
    cache.set(run, o);
  }
  return o;
}
export function met(s: { runs: string[] }): string[] {
  const last = s.runs.at(-1);
  if (!last) return [];
  const now = outcome(last);
  const [step, tries, spacing, seed] = last.split(',');
  const twins = s.runs.filter((r) => { const p = r.split(','); return p[0] === step && p[1] === tries && p[2] === spacing && p[3] !== seed; });
  return [
    now.honest && s.runs.some((r) => r.split(',')[3] !== seed && outcome(r).honest) && 'two',
    twins.some((r) => outcome(r).found !== now.found) && 'luck',
    now.found && !now.honest && Number(spacing) > 5 && 'wall',
  ].filter(Boolean) as string[];
}
