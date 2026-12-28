/** Grid searches for the planning labs, matching lesson-code/graph-search/ and lesson-code/a-star/. */
import { neighbours, type Square } from './flat';

export interface Result { route: Square[] | null; explored: Square[] }

function walkBack(cameFrom: Map<string, Square | null>, end: Square) {
  const route: Square[] = [];
  for (let s: Square | null = end; s; s = cameFrom.get(String(s))!) route.push(s);
  return route.reverse();
}

/** Take the square that has waited longest (breadth-first) or the newest one. */
export function waitingSearch(grid: string[], start: Square, goal: Square, newestFirst: boolean): Result {
  const cameFrom = new Map<string, Square | null>([[String(start), null]]);
  const waiting: Square[] = [start], explored: Square[] = [];
  while (waiting.length) {
    const square = newestFirst ? waiting.pop()! : waiting.shift()!;
    explored.push(square);
    if (String(square) === String(goal)) return { route: walkBack(cameFrom, square), explored };
    for (const step of neighbours(grid, square)) {
      if (!cameFrom.has(String(step))) { cameFrom.set(String(step), square); waiting.push(step); }
    }
  }
  return { route: null, explored };
}

export const manhattan = (a: Square, b: Square) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

/** Smallest cost + weight × hint first. Weight 0 is Dijkstra's algorithm, 1 is A*. */
export function bestFirst(grid: string[], start: Square, goal: Square, weight: number): Result {
  const cost = new Map<string, number>([[String(start), 0]]);
  const cameFrom = new Map<string, Square | null>([[String(start), null]]);
  const done = new Set<string>(), explored: Square[] = [];
  const first = weight * manhattan(start, goal);
  const open = [{ total: first, hint: first, order: 0, square: start }];
  let added = 0;
  while (open.length) {
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      const a = open[i]!, b = open[best]!;
      if ((a.total - b.total || a.hint - b.hint || a.order - b.order) < 0) best = i;
    }
    const { square } = open.splice(best, 1)[0]!;
    if (done.has(String(square))) continue;
    done.add(String(square));
    explored.push(square);
    if (String(square) === String(goal)) return { route: walkBack(cameFrom, square), explored };
    for (const step of neighbours(grid, square)) {
      const id = String(step), next = cost.get(String(square))! + 1;
      if (!done.has(id) && next < (cost.get(id) ?? Infinity)) {
        cost.set(id, next);
        cameFrom.set(id, square);
        const hint = weight * manhattan(step, goal);
        open.push({ total: next + hint, hint, order: ++added, square: step });
      }
    }
  }
  return { route: null, explored };
}
