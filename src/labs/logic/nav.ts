/** A toy navigation stack for the flat. Matches lesson-code/nav2/_nav.py. */
import { CELL, MAP, type Square } from './flat';

export const START: Square = [3, 9], GOAL: Square = [21, 5];
export const TRUE_RADIUS = 15, SIGHT = 6;
export type Box = 'none' | 'open' | 'doorway' | 'gone';
export const BOXES: Record<Box, Square[]> = { none: [], open: [[16, 5]], doorway: [[12, 7], [12, 8], [12, 9]], gone: [] };
const COLS = MAP[0]!.length, ROWS = MAP.length;
const id = ([c, r]: Square) => r * COLS + c;
const at = (i: number): Square => [i % COLS, Math.floor(i / COLS)];
const WALLS: Square[] = MAP.flatMap((line, r) => [...line].flatMap((m, c): Square[] => (m === '#' ? [[c, r]] : [])));

function distance([c, r]: Square, solids: Square[]) {
  const x = c * CELL + CELL / 2, y = r * CELL + CELL / 2;
  let best = Infinity;
  for (const [sc, sr] of solids) best = Math.min(best, Math.hypot(Math.max(sc * CELL - x, 0, x - (sc + 1) * CELL), Math.max(sr * CELL - y, 0, y - (sr + 1) * CELL)));
  return best;
}

export function costmap(seen: Set<number>, radius: number, inflate: boolean) {
  const solids = [...WALLS, ...[...seen].map(at)];
  const solid = new Set(solids.map(id));
  return Array.from({ length: COLS * ROWS }, (_, i) => {
    const d = distance(at(i), solids);
    if (solid.has(i) || d <= radius) return 253;
    return inflate ? Math.floor(252 * Math.exp(-0.1 * (d - radius))) : 0;
  });
}

/** A* with a price for driving near things. Ties are broken in the order squares were queued. */
export function plan(costs: number[], start: Square, goal: Square): Square[] | null {
  const queue: [f: number, order: number, i: number][] = [[0, 0, id(start)]];
  const came = new Map<number, number>(), best = new Map<number, number>([[id(start), 0]]);
  let order = 0;
  while (queue.length) {
    let k = 0;
    queue.forEach((q, j) => { if (q[0] < queue[k]![0] || (q[0] === queue[k]![0] && q[1] < queue[k]![1])) k = j; });
    const [, , here] = queue.splice(k, 1)[0]!;
    if (here === id(goal)) {
      const path: Square[] = [];
      for (let i = here; i !== id(start); i = came.get(i)!) path.push(at(i));
      return path.reverse();
    }
    const [c, r] = at(here);
    for (const step of [[c, r - 1], [c + 1, r], [c, r + 1], [c - 1, r]] as Square[]) {
      if (step[0] < 0 || step[0] >= COLS || step[1] < 0 || step[1] >= ROWS) continue;
      const s = id(step);
      if (costs[s]! >= 253) continue;
      const total = best.get(here)! + 1 + costs[s]! / 50;
      if (!best.has(s) || total < best.get(s)!) {
        best.set(s, total);
        came.set(s, here);
        queue.push([total + Math.abs(step[0] - goal[0]) + Math.abs(step[1] - goal[1]), ++order, s]);
      }
    }
  }
  return null;
}

export interface Trip { arrived: boolean; scraped: boolean; path: Square[]; log: string[]; seen: Set<number> }
export interface Settings { radius: number; inflate: boolean; box: Box; recover: boolean }

export function navigate({ radius, inflate, box, recover }: Settings): Trip {
  const real = new Set(BOXES[box].map(id));
  let seen = new Set(box === 'gone' ? BOXES.doorway.map(id) : []);
  const solids = [...WALLS, ...BOXES[box]];
  let here = START, scraped = false, tries = 0, old: number | null = null;
  const path = [START], log: string[] = [];
  const done = (arrived: boolean, line: string): Trip => ({ arrived, scraped, path, log: [...log, line], seen });
  for (let n = 0; n < 200; n++) {
    for (let i = 0; i < COLS * ROWS; i++) {
      const [c, r] = at(i);
      if (Math.hypot(c - here[0], r - here[1]) <= SIGHT) real.has(i) ? seen.add(i) : seen.delete(i);
    }
    const route = plan(costmap(seen, radius, inflate), here, GOAL);
    if (!route) {
      if (!recover || tries === 3) return done(false, 'goal failed: no path');
      tries++;
      if (tries === 1) { log.push('no path: clear the costmap'); seen = new Set(); } else log.push('no path: wait and look again');
      continue;
    }
    if (old !== null && route.length > old) log.push(`new path at square (${here[0]}, ${here[1]}), ${route.length - old} squares longer`);
    old = route.length - 1;
    here = route[0]!;
    path.push(here);
    if (distance(here, solids) < TRUE_RADIUS) scraped = true;
    if (here[0] === GOAL[0] && here[1] === GOAL[1]) return done(true, 'goal reached');
  }
  return done(false, 'goal failed: too long');
}
