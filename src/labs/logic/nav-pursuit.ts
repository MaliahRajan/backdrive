/** Pure pursuit for the two-wheeled robot. Matches lesson-code/path-following/pursuit.py. Metres, y up. */
import { clear } from './nav-rrt';

export type Point = [number, number];
export const WIDTH = 0.16, TOP = 0.3, DT = 0.05, SHARP = 0.3;
export const CORNERS: Point[] = [[1.9, 0.5], [1.9, 1.5], [3.0, 1.5], [3.0, 0.7]];
const dist = (a: Point, b: Point) => Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
export const hits = (x: number, y: number) => !clear(x * 100, 320 - y * 100);

export function densify(corners: Point[], gap = 0.01) {
  const points: Point[] = [corners[0]!];
  for (let c = 0; c < corners.length - 1; c++) {
    const a = corners[c]!, b = corners[c + 1]!, n = Math.round(dist(a, b) / gap);
    for (let i = 1; i <= n; i++) points.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  }
  return points;
}

export function curvature(x: number, y: number, heading: number, point: Point) {
  const dx = point[0] - x, dy = point[1] - y;
  const sideways = -Math.sin(heading) * dx + Math.cos(heading) * dy;
  const d2 = dx * dx + dy * dy;
  return d2 === 0 ? 0 : (2 * sideways) / d2;
}

export interface Drive { look: number; speed: number; lag: number; slow: boolean }
export function follow({ look, speed, lag, slow }: Drive, limit = 60) {
  const path = densify(CORNERS);
  let [x, y] = CORNERS[0]!;
  let heading = Math.PI / 2, left = 0, right = 0, nearest = 0, t = 0, worst = 0, hit = false;
  const trail: Point[] = [[x, y]], end = CORNERS.at(-1)!;
  while (t < limit) {
    for (let i = nearest + 1; i < Math.min(nearest + 40, path.length); i++) if (dist([x, y], path[i]!) <= dist([x, y], path[nearest]!)) nearest = i;
    let j = nearest;
    while (j < path.length - 1 && dist([x, y], path[j]!) < look) j++;
    const kappa = curvature(x, y, heading, path[j]!);
    let v = speed;
    if (slow && Math.abs(kappa) * SHARP > 1) v = Math.max(0.05, speed / (SHARP * Math.abs(kappa)));
    const want = [v - (v * kappa * WIDTH) / 2, v + (v * kappa * WIDTH) / 2] as const;
    const k = Math.max(1, Math.abs(want[0]) / TOP, Math.abs(want[1]) / TOP);
    const share = lag === 0 ? 1 : Math.min(1, DT / lag);
    left += (want[0] / k - left) * share;
    right += (want[1] / k - right) * share;
    const turn = (right - left) / WIDTH;
    v = (right + left) / 2;
    if (Math.abs(turn) < 1e-9) {
      x += v * DT * Math.cos(heading); y += v * DT * Math.sin(heading);
    } else {
      const next = heading + turn * DT;
      x += (v / turn) * (Math.sin(next) - Math.sin(heading)); y -= (v / turn) * (Math.cos(next) - Math.cos(heading));
      heading = next;
    }
    t += DT;
    trail.push([x, y]);
    let off = Infinity;
    for (let i = Math.max(0, nearest - 60); i < Math.min(path.length, nearest + 60); i++) off = Math.min(off, dist([x, y], path[i]!));
    worst = Math.max(worst, off);
    if (hits(x, y)) { hit = true; break; }
    if (dist([x, y], end) < 0.03) break;
  }
  return { trail, time: t, worst, hit, arrived: dist([x, y], end) < 0.03 && !hit };
}
