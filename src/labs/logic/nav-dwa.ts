/** A small dynamic window planner. Matches lesson-code/local-avoidance/dwa.py. Metres, y up. */
import { CELL, MAP } from './flat';

export type Point = [number, number];
export type Square = [left: number, bottom: number, side: number];
export type Scene = 'doorway' | 'desk';
export const RADIUS = 0.15, DT = 0.1, VMAX = 0.25, WMAX = 2, ACC = 0.5, TURN_ACC = 4, CAP = 0.2, SENSOR = 1.5;
export const WALLS: Square[] = MAP.flatMap((line, r) => [...line].flatMap((mark, c): Square[] =>
  mark === '#' ? [[(c * CELL) / 100, (320 - r * CELL - CELL) / 100, CELL / 100]] : []));
export const BAG: Square = [1.6, 1.4, 0.2];
export const SCENES: Record<Scene, { start: Point; goal: Point; extra: Square[]; path: Point[] }> = {
  doorway: { start: [0.7, 1.5], goal: [3.0, 1.5], extra: [BAG], path: [[0.7, 1.5], [1.3, 1.5], [1.7, 1.15], [2.1, 1.5], [3.0, 1.5]] },
  desk: { start: [2.8, 1.3], goal: [4.3, 1.3], extra: [], path: [[2.8, 1.3], [3.0, 0.6], [4.3, 0.6], [4.3, 1.3]] },
};

export function room(x: number, y: number, squares: Square[]) {
  let best = 10;
  for (const [left, bottom, side] of squares) {
    const dx = Math.max(left - x, 0, x - left - side), dy = Math.max(bottom - y, 0, y - bottom - side);
    best = Math.min(best, Math.sqrt(dx * dx + dy * dy) - RADIUS);
  }
  return best;
}
function move(x: number, y: number, heading: number, v: number, w: number, t: number): [number, number, number] {
  if (Math.abs(w) < 1e-9) return [x + v * t * Math.cos(heading), y + v * t * Math.sin(heading), heading];
  const next = heading + w * t;
  return [x + (v / w) * (Math.sin(next) - Math.sin(heading)), y - (v / w) * (Math.cos(next) - Math.cos(heading)), next];
}
export function window(v: number, w: number) {
  const speeds = [-1, 0, 1].map((k) => Math.min(VMAX, Math.max(0, v + ACC * DT * k)));
  const turns = Array.from({ length: 11 }, (_, i) => Math.min(WMAX, Math.max(-WMAX, w + (TURN_ACC * DT * (i - 5)) / 5)));
  return speeds.flatMap((a) => turns.map((b): [number, number] => [a, b]));
}
export interface Weights { horizon: number; goal: number; clear: number; speed: number }
export function judge(pose: [number, number, number], v: number, w: number, target: Point, squares: Square[], s: Weights) {
  let [x, y, heading] = pose;
  const arc: Point[] = [];
  let least = CAP;
  for (let i = 1; i <= Math.round(s.horizon / DT); i++) {
    [x, y, heading] = move(x, y, heading, v, w, DT);
    arc.push([x, y]);
    const gap = room(x, y, squares);
    if (gap <= 0) return { score: null, arc };
    least = Math.min(least, gap);
  }
  const away = Math.sqrt((target[0] - x) ** 2 + (target[1] - y) ** 2);
  const turn = Math.atan2(target[1] - y, target[0] - x) - heading + Math.PI, full = 2 * Math.PI;
  const off = Math.abs(((turn % full) + full) % full - Math.PI);
  return { score: -s.goal * (away + 0.1 * off) + s.clear * least + s.speed * v, arc };
}
function carrot(path: Point[], x: number, y: number, progress: number, look = 0.4) {
  const points: Point[] = [path[0]!];
  for (let c = 0; c < path.length - 1; c++) {
    const a = path[c]!, b = path[c + 1]!, n = Math.round(Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) / 0.05);
    for (let i = 1; i <= n; i++) points.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  }
  const d2 = (i: number) => (points[i]![0] - x) ** 2 + (points[i]![1] - y) ** 2;
  let best = progress;
  for (let i = progress + 1; i < Math.min(points.length, progress + 10); i++) if (d2(i) < d2(best)) best = i;
  return { target: points[Math.min(points.length - 1, best + Math.round(look / 0.05))]!, progress: best };
}
export interface Settings extends Weights { scene: Scene; guided: boolean }
export type Outcome = 'arrived' | 'hit something' | 'stuck' | 'out of time';

export function drive(s: Settings, limit = 40) {
  const { start, goal, extra, path } = SCENES[s.scene];
  const world = [...WALLS, ...extra];
  let pose: [number, number, number] = [start[0], start[1], 0];
  let v = 0, w = 0, t = 0, progress = 0;
  const trail: Point[] = [start];
  let result: Outcome = 'out of time';
  const reach = VMAX * s.horizon + RADIUS + CAP + 0.2;
  while (t < limit) {
    const [x, y, heading] = pose;
    const within = (q: Square, d: number) => (q[0] + q[2] / 2 - x) ** 2 + (q[1] + q[2] / 2 - y) ** 2 <= d ** 2;
    const near = world.filter((q) => within(q, SENSOR) && within(q, reach));
    let target = goal;
    if (s.guided) ({ target, progress } = carrot(path, x, y, progress));
    let best: number | null = null, pick: [number, number] | null = null;
    for (const [a, b] of window(v, w)) {
      const { score } = judge(pose, a, b, target, near, s);
      if (score !== null && (best === null || score > best)) { best = score; pick = [a, b]; }
    }
    [v, w] = pick ?? [Math.max(0, v - ACC * DT), 0];
    pose = move(x, y, heading, v, w, DT);
    t += DT;
    trail.push([pose[0], pose[1]]);
    if (room(pose[0], pose[1], world) <= 0) { result = 'hit something'; break; }
    if ((pose[0] - goal[0]) ** 2 + (pose[1] - goal[1]) ** 2 < 0.15 ** 2) { result = 'arrived'; break; }
    const old = trail.at(-60);
    if (trail.length > 60 && old && (pose[0] - old[0]) ** 2 + (pose[1] - old[1]) ** 2 < 0.05 ** 2) { result = 'stuck'; break; }
  }
  return { trail, time: t, result };
}
