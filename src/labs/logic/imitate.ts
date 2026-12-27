/** Nearest-neighbour imitation: at each step copy the action of the closest demonstrated state.
 *  Real LeRobot policies are neural networks; the failure shown here (drift) is the same idea. */
export interface Pt { x: number; y: number }
export interface Sample extends Pt { dx: number; dy: number; last?: boolean }
export function samples(demos: Pt[][]): Sample[] {
  const out: Sample[] = [];
  for (const d of demos) for (let i = 0; i + 1 < d.length; i++)
    out.push({ x: d[i]!.x, y: d[i]!.y, dx: d[i + 1]!.x - d[i]!.x, dy: d[i + 1]!.y - d[i]!.y, last: i + 2 === d.length });
  return out;
}
export function nearest(data: Sample[], p: Pt) {
  let best: Sample | null = null, dist = Infinity;
  for (const s of data) {
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d < dist) { dist = d; best = s; }
  }
  return { sample: best, dist };
}
/** Stops when a demonstration has been copied to its end, or on arrival within `radius` of the goal. */
export function rollout(data: Sample[], start: Pt, steps: number, goal?: Pt, radius = 26): Pt[] {
  const path = [start];
  let p = start;
  for (let i = 0; i < steps; i++) {
    const { sample } = nearest(data, p);
    if (!sample) break;
    p = { x: p.x + sample.dx, y: p.y + sample.dy };
    path.push(p);
    if (sample.last || (goal && Math.hypot(p.x - goal.x, p.y - goal.y) < radius)) break;
  }
  return path;
}
/** Resample a freehand stroke to evenly spaced points so speed does not depend on the mouse. */
export function resample(path: Pt[], spacing: number): Pt[] {
  if (path.length < 2) return path.slice();
  const out = [path[0]!];
  let prev = path[0]!, carry = 0;
  for (const next of path.slice(1)) {
    let len = Math.hypot(next.x - prev.x, next.y - prev.y);
    while (carry + len >= spacing) {
      const t = (spacing - carry) / len;
      prev = { x: prev.x + (next.x - prev.x) * t, y: prev.y + (next.y - prev.y) * t };
      out.push(prev);
      len = Math.hypot(next.x - prev.x, next.y - prev.y);
      carry = 0;
    }
    carry += len;
    prev = next;
  }
  return out;
}
