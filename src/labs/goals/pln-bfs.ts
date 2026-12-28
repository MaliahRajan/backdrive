import { grow, free, type Square } from '../logic/flat';
import { waitingSearch } from '../logic/grid-search';

export const START: Square = [3, 9];
/** The robot's grid, with the doorway blocked if `shut`. */
export function world(shut: boolean) {
  const grid = grow(15);
  if (shut) for (const row of [7, 8, 9]) grid[row] = `${grid[row]!.slice(0, 12)}#${grid[row]!.slice(13)}`;
  return grid;
}
/** A finished search is recorded as "col,row,newest,shut", the last two as 0 or 1. */
export const runSearch = (run: string) => {
  const [col, row, newest, shut] = run.split(',').map(Number) as [number, number, number, number];
  const grid = world(shut === 1);
  return { col, row, newest, shut, open: free(grid, [col, row]), result: waitingSearch(grid, START, [col, row], newest === 1) };
};
export const tasks = [
  { id: 'arrive', task: 'Search oldest first to a goal in the right-hand room, to the end.' },
  { id: 'worse', task: 'For a goal other than the one you start with, finish both orders and find newest first giving a longer route.' },
  { id: 'none', task: 'Make a search for a free goal square end with no route.' },
];
export function met(s: { runs: string[] }): string[] {
  const last = s.runs.at(-1);
  if (!last) return [];
  const now = runSearch(last);
  const other = `${now.col},${now.row},${1 - now.newest},${now.shut}`;
  let worse = false;
  if (s.runs.includes(other) && now.result.route && !(now.col === 8 && now.row === 9)) {
    const a = now.result.route.length, b = runSearch(other).result.route!.length;
    worse = now.newest ? a > b : b > a;
  }
  return [!now.newest && now.col > 12 && now.result.route && 'arrive', worse && 'worse', now.open && !now.result.route && 'none'].filter(Boolean) as string[];
}
