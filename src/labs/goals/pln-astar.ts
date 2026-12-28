import { grow, type Square } from '../logic/flat';
import { bestFirst } from '../logic/grid-search';

export const START: Square = [3, 9];
/** A search is recorded as "col,row,weight". */
export const runSearch = (run: string) => {
  const [col, row, weight] = run.split(',').map(Number) as [number, number, number];
  return { col, row, weight, result: bestFirst(grow(15), START, [col, row], weight) };
};
export const tasks = [
  { id: 'save', task: 'For one goal in the right-hand room, run weight 0 and weight 1. See A* explore less for the same length.' },
  { id: 'longer', task: 'Break the promise: find a goal and a weight above 1 that give a longer route than weight 0 does.' },
  { id: 'greedy', task: 'Find a weight above 1 that explores less than weight 1 and still finds a shortest route. Run 0 and 1 too.' },
];
export function met(s: { runs: string[] }): string[] {
  const last = s.runs.at(-1);
  if (!last) return [];
  const { col, row } = runSearch(last);
  const same = s.runs.map(runSearch).filter((r) => r.col === col && r.row === row && r.result.route);
  const dijkstra = same.find((r) => r.weight === 0)?.result, star = same.find((r) => r.weight === 1)?.result;
  if (!dijkstra) return [];
  const best = dijkstra.route!.length;
  const greedy = same.filter((r) => r.weight > 1);
  return [
    col > 12 && star && star.route!.length === best && star.explored.length < dijkstra.explored.length && 'save',
    greedy.some((r) => r.result.route!.length > best) && 'longer',
    star && greedy.some((r) => r.result.route!.length === best && r.result.explored.length < star.explored.length) && 'greedy',
  ].filter(Boolean) as string[];
}
