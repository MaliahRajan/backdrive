/** A rapidly exploring random tree on the flat. Matches lesson-code/sampling-planners/. Lengths in cm, y down. */
import { CELL, MAP } from './flat';

export type Point = [number, number];
export const RADIUS = 15, START: Point = [70, 190], GOAL: Point = [430, 190];
const SOLID: Point[] = MAP.flatMap((line, r) => [...line].flatMap((mark, c): Point[] => (mark === '#' ? [[c * CELL, r * CELL]] : [])));

export function clear(x: number, y: number) {
  return !SOLID.some(([left, top]) => {
    const dx = Math.max(left - x, 0, x - (left + CELL));
    const dy = Math.max(top - y, 0, y - (top + CELL));
    return dx * dx + dy * dy <= RADIUS * RADIUS;
  });
}
export function distance(a: Point, b: Point) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return Math.sqrt(dx * dx + dy * dy);
}
export function segmentClear(a: Point, b: Point, spacing = 5, open = clear) {
  const n = Math.max(1, Math.ceil(distance(a, b) / spacing));
  for (let i = 1; i <= n; i++) if (!open(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false;
  return open(a[0], a[1]);
}
/** The same small generator as flat.py, so a seed means the same tree in both. */
export function random(seed: number) {
  let state = (seed * 1000003) % 2147483647;
  const next = () => { state = (state * 48271) % 2147483647; return state / 2147483647; };
  for (let i = 0; i < 5; i++) next();
  return next;
}
export interface Settings { step: number; tries: number; spacing: number; seed: number }
export interface Tree { nodes: Point[]; parent: (number | null)[]; route: Point[] | null; used: number }

/** Where the tree grows. The lesson's flat is the default; the Workbench passes a painted map. */
export interface World { start: Point; goal: Point; open: (x: number, y: number) => boolean }

export function rrt({ seed, step, tries, spacing }: Settings, bias = 0.05, { start, goal, open }: World = { start: START, goal: GOAL, open: clear }): Tree {
  const next = random(seed);
  const nodes: Point[] = [start], parent: (number | null)[] = [null];
  for (let attempt = 1; attempt <= tries; attempt++) {
    const sample: Point = next() < bias ? goal : [next() * 480, next() * 320];
    let i = 0;
    for (let k = 1; k < nodes.length; k++) if (distance(nodes[k]!, sample) < distance(nodes[i]!, sample)) i = k;
    const near = nodes[i]!, d = distance(near, sample);
    if (d === 0) continue;
    const reach = Math.min(step, d);
    const fresh: Point = [near[0] + ((sample[0] - near[0]) * reach) / d, near[1] + ((sample[1] - near[1]) * reach) / d];
    if (!segmentClear(near, fresh, spacing, open)) continue;
    nodes.push(fresh);
    parent.push(i);
    if (distance(fresh, goal) <= step && segmentClear(fresh, goal, spacing, open)) {
      nodes.push(goal);
      parent.push(nodes.length - 2);
      const route: Point[] = [];
      for (let k: number | null = nodes.length - 1; k !== null; k = parent[k]!) route.push(nodes[k]!);
      return { nodes, parent, route: route.reverse(), used: attempt };
    }
  }
  return { nodes, parent, route: null, used: tries };
}
export const routeLength = (route: Point[]) => route.slice(1).reduce((sum, p, i) => sum + distance(route[i]!, p), 0);
/** Tested every 1 cm, far more finely than the planner may have tested. */
export const reallyClear = (route: Point[]) => route.slice(1).every((p, i) => segmentClear(route[i]!, p, 1));
