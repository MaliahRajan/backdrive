/** Turn and position of an outline from its visible points. tests/unit/see3-pose.test.ts compares it with lesson-code/object-pose/02_pose_from_cloud.py. */
import { bestFit, gapOf, nearest, sample, type Point } from './see3-icp';

export type Thing = 'ell' | 'bar' | 'square';
export type Method = 'axis' | 'fit';
const CORNERS: Record<Thing, Point[]> = {
  ell: [[0, 0], [8, 0], [8, 2], [2, 2], [2, 5], [0, 5]],
  bar: [[0, 0], [8, 0], [8, 3], [0, 3]],
  square: [[0, 0], [5, 0], [5, 5], [0, 5]],
};
const closed = (t: Thing) => [...CORNERS[t], CORNERS[t][0]!];
const mean = (p: Point[]): Point => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
export const turned = ([x, y]: Point, deg: number): Point => {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  return [c * x - s * y, s * x + c * y];
};
export const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const about = (p: Point[], from: Point, deg: number, to: Point) => p.map(([x, y]): Point => { const r = turned([x - from[0], y - from[1]], deg); return [r[0] + to[0], r[1] + to[1]]; });

/** The stored model, and the points the camera sees. `hidden` is a percentage. */
export function scene(thing: Thing, angle: number, hidden: number) {
  const model = sample(closed(thing), 0, 0.1), middle = mean(model);
  const all = about(sample(closed(thing), 0.25), middle, angle, [middle[0] + 1.5, middle[1] - 1]);
  const order = all.map((_, i) => i).sort((a, b) => Math.round(all[a]![0] * 1e6) - Math.round(all[b]![0] * 1e6));
  const keep = new Set(order.slice(0, all.length - Math.floor((all.length * hidden) / 100)));
  return { model, middle, seen: all.filter((_, i) => keep.has(i)) };
}

/** The angle of the line along which the points spread out most. */
export function direction(p: Point[]) {
  const [mx, my] = mean(p);
  let xx = 0, yy = 0, xy = 0;
  for (const [x, y] of p) { xx += (x - mx) ** 2; yy += (y - my) ** 2; xy += (x - mx) * (y - my); }
  return (0.5 * Math.atan2(2 * xy, xx - yy) * 180) / Math.PI;
}

/** A pose: how far the object is turned, and where its own origin (the middle of the model) is. */
export interface Pose { angle: number; at: Point; gap: number }

export function estimate(model: Point[], seen: Point[], method: Method): Pose {
  const middle = mean(model), centre = mean(seen);
  if (method === 'axis') {
    const angle = ((((direction(seen) - direction(model) + 90) % 180) + 180) % 180) - 90; // a line has no front
    return { angle, at: centre, gap: gapOf(about(seen, centre, -angle, middle), model) };
  }
  let best: Pose | null = null;
  for (let start = 0; start < 360; start += 45) {
    let moved = about(seen, centre, -start, middle), total = -start, previous = Infinity, gap = 0;
    for (let i = 0; i < 40; i++) {
      const partner = moved.map((p) => model[nearest(p, model).index]!);
      const { angle } = bestFit(moved, partner);
      moved = about(moved, mean(moved), angle, mean(partner));
      total += angle;
      gap = gapOf(moved, model);
      if (previous - gap < 1e-6) break;
      previous = gap;
    }
    if (!best || gap < best.gap - 1e-6) {
      // Undo the move to find where the model's origin lies among the seen points.
      const back = turned([middle[0] - moved[0]![0], middle[1] - moved[0]![1]], -total);
      best = { angle: wrap(-total), at: [seen[0]![0] + back[0], seen[0]![1] + back[1]], gap };
    }
  }
  return best!;
}

const place = (model: Point[], middle: Point, pose: { angle: number; at: Point }) => about(model, middle, pose.angle, pose.at);

/** Rotation error, ADD and ADD-S against the truth. */
export function score(thing: Thing, angle: number, hidden: number, method: Method) {
  const { model, middle, seen } = scene(thing, angle, hidden);
  const found = estimate(model, seen, method);
  const truth = place(model, middle, { angle, at: [middle[0] + 1.5, middle[1] - 1] }), guess = place(model, middle, found);
  const add = truth.reduce((s, p, i) => s + Math.hypot(p[0] - guess[i]![0], p[1] - guess[i]![1]), 0) / truth.length;
  const adds = truth.reduce((s, p) => s + Math.sqrt(nearest(p, guess).squared), 0) / truth.length;
  return { found, seen, truth, guess, turn: Math.abs(wrap(found.angle - angle)), add, adds };
}
