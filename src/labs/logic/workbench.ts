/** The sums behind the free-play benches. tests/unit/workbench.test.ts. */
import { clamped, deg, forward, inverse, L1, L2, type P } from './arm';
import { CELL } from './flat';
import { beam, HIT, MISS, probability } from './occupancy';
import { random } from './nav-rrt';

const rad = (d: number) => (d * Math.PI) / 180;

/* Reach: the two-link arm of the lessons with a short wrist on the end. Centimetres and degrees. */
export const L3 = 8;
export const LIMITS = { shoulder: [0, 180], elbow: [-135, 135], wrist: [-120, 120] } as const;
const inside = (v: number, [lo, hi]: readonly [number, number]) => v >= lo - 1e-6 && v <= hi + 1e-6;
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
export interface Pose { t1: number; t2: number; t3: number }
export interface Reach extends Pose { result: 'reached' | 'limits' | 'far' }

export function joints({ t1, t2, t3 }: Pose) {
  const { elbow, hand: wrist } = forward(t1, t2);
  const a = rad(t1 + t2 + t3);
  return { elbow, wrist, tip: { x: wrist.x + L3 * Math.cos(a), y: wrist.y + L3 * Math.sin(a) } };
}

/** `hand`: the direction the last link must point, or null to let the solver choose. */
export function reach(target: P, bend: 1 | -1, hand: number | null, limits = true): Reach {
  const towards = deg(Math.atan2(target.y, target.x));
  const tries = hand === null ? Array.from({ length: 72 }, (_, i) => towards + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 5) : [hand];
  let blocked: Pose | null = null;
  for (const phi of tries) {
    const wrist = { x: target.x - L3 * Math.cos(rad(phi)), y: target.y - L3 * Math.sin(rad(phi)) };
    for (const b of [bend, bend === 1 ? -1 : 1] as const) {
      const found = inverse(wrist, b);
      if (!found) continue;
      const pose = { t1: found.t1, t2: found.t2, t3: wrap(phi - found.t1 - found.t2) };
      if (!limits || (inside(pose.t1, LIMITS.shoulder) && inside(pose.t2, LIMITS.elbow) && inside(pose.t3, LIMITS.wrist))) return { ...pose, result: 'reached' };
      blocked ??= pose;
    }
  }
  const stop = (v: number, [lo, hi]: readonly [number, number]) => (limits ? Math.min(hi, Math.max(lo, v)) : v);
  // No pose does it: stretch towards the target as far as the joints allow.
  const pose = blocked ?? { ...clamped({ x: (L1 + L2) * 2 * Math.cos(rad(towards)), y: (L1 + L2) * 2 * Math.sin(rad(towards)) }, bend), t3: 0 };
  return { t1: stop(pose.t1, LIMITS.shoulder), t2: stop(pose.t2, LIMITS.elbow), t3: stop(pose.t3, LIMITS.wrist), result: blocked ? 'limits' : 'far' };
}

/* Maps for the paths and mapping benches: 24 × 16 squares of 20 cm, with a wall all round. */
export const COLS = 24, ROWS = 16;
const room = (walls: [col: number, row: number, wide: number, high: number][]) => Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) =>
  (r === 0 || c === 0 || r === ROWS - 1 || c === COLS - 1 || walls.some(([x, y, w, h]) => c >= x && c < x + w && r >= y && r < y + h) ? '#' : '.')).join(''));
export const ROOMS = {
  open: { name: 'Open floor', map: room([]) },
  office: { name: 'Office', map: room([[5, 3, 4, 3], [15, 1, 3, 6], [7, 11, 6, 2], [17, 10, 4, 3]]) },
  corridor: { name: 'Corridors', map: room([[1, 5, 17, 1], [6, 10, 17, 1]]) },
  cluttered: { name: 'Cluttered', map: room([[4, 3, 2, 2], [10, 2, 2, 3], [17, 4, 3, 2], [7, 8, 3, 2], [14, 8, 2, 3], [4, 12, 2, 2], [19, 11, 2, 2]]) },
} as const;
export type RoomId = keyof typeof ROOMS;

/** Maps for the path planners. Start and goal are the same on each: square (2, 13) and square (21, 2). */
export const COURSES = {
  warehouse: { name: 'Warehouse', map: room([[5, 3, 2, 8], [10, 5, 2, 8], [15, 3, 2, 8]]) },
  slalom: { name: 'Slalom', map: room([[6, 1, 1, 11], [11, 4, 1, 11], [16, 1, 1, 11]]) },
  maze: { name: 'Maze', map: room([[4, 3, 1, 12], [4, 3, 6, 1], [8, 6, 1, 6], [8, 11, 8, 1], [12, 1, 1, 7], [15, 4, 1, 8], [15, 4, 5, 1], [19, 7, 4, 1], [18, 10, 1, 5]]) },
  clear: { name: 'Clear', map: room([]) },
} as const;
export type CourseId = keyof typeof COURSES;

/** Is the point (in cm) in a free square of this map? */
export const openAt = (map: readonly string[]) => (x: number, y: number) => map[Math.floor(y / CELL)]?.[Math.floor(x / CELL)] === '.';

/* Mapping: a robot with a lidar of 90 beams. */
export interface Bot { x: number; y: number; heading: number }
export type Cells = Map<string, number>;
export const STEP = 20;

export function sweep(map: readonly string[], cells: Cells, bot: Bot, noise = 0, next = random(1)) {
  const hits: P[] = [];
  const passed = new Set<string>(), ends = new Set<string>();
  const key = (d: number, a: number) => `${Math.floor((bot.x + d * Math.cos(a)) / CELL)},${Math.floor((bot.y + d * Math.sin(a)) / CELL)}`;
  for (let i = 0; i < 90; i++) {
    const a = rad(bot.heading + 4 * i + 2);
    const [distance, hit] = beam(map as string[], bot.x, bot.y, a);
    const read = hit ? Math.max(0, distance + noise * (next() * 2 - 1)) : distance;
    for (let d = 0; d < read - 2; d += 2) passed.add(key(d, a));
    if (hit) { ends.add(key(read, a)); hits.push({ x: bot.x + read * Math.cos(a), y: bot.y + read * Math.sin(a) }); }
  }
  for (const cell of new Set([...passed, ...ends])) {
    const l = (cells.get(cell) ?? 0) + (ends.has(cell) ? HIT : MISS);
    cells.set(cell, Math.max(-3.5, Math.min(3.5, l)));
  }
  return hits;
}

export const state = (cells: Cells, col: number, row: number) => {
  const p = probability(cells.get(`${col},${row}`) ?? 0);
  return p >= 0.65 ? '#' : p <= 0.25 ? '.' : '?';
};
/** Share of the squares the map has made up its mind about, and how many of those are wrong. */
export function score(map: readonly string[], cells: Cells) {
  let known = 0, wrong = 0;
  map.forEach((line, r) => [...line].forEach((truth, c) => { const s = state(cells, c, r); if (s !== '?') { known++; if (s !== truth) wrong++; } }));
  return { mapped: Math.round((known / (COLS * ROWS)) * 100), wrong };
}

/** One step straight ahead, unless that would come within 10 cm of a wall. */
export function ahead(map: readonly string[], bot: Bot): Bot | null {
  const a = rad(bot.heading);
  return beam(map as string[], bot.x, bot.y, a)[0] < STEP + 10 ? null : { ...bot, x: bot.x + STEP * Math.cos(a), y: bot.y + STEP * Math.sin(a) };
}
export const turned = (bot: Bot, by: number): Bot => ({ ...bot, heading: wrap(bot.heading + by) });
/** Drive by itself: straight on while there is room, otherwise turn towards the more open side. */
export function patrol(map: readonly string[], bot: Bot, next: () => number): Bot {
  const far = (by: number) => beam(map as string[], bot.x, bot.y, rad(bot.heading + by))[0];
  if (next() > 0.08) { const forwardStep = ahead(map, bot); if (forwardStep) return forwardStep; }
  return turned(bot, far(90) + next() * 40 > far(-90) + next() * 40 ? 45 : -45);
}
