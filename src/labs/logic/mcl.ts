/** Monte Carlo localisation in the flat. Matches lesson-code/localisation/_mcl.py. */
import { CELL, MAP } from './flat';
import { beam } from './occupancy';

export type Pose = [x: number, y: number, heading: number];
const FINE = 5;
let field: number[][] | null = null;
/** Distance from each 5 cm point to the nearest solid square, built on first use. */
function table() {
  if (field) return field;
  const walls = MAP.flatMap((line, r) => [...line].flatMap((m, c) => (m === '#' ? [[c * CELL, r * CELL] as const] : [])));
  field = Array.from({ length: (MAP.length * CELL) / FINE }, (_, j) => Array.from({ length: (MAP[0]!.length * CELL) / FINE }, (_, i) => {
    const x = i * FINE + FINE / 2, y = j * FINE + FINE / 2;
    return Math.min(...walls.map(([wx, wy]) => Math.hypot(Math.max(wx - x, 0, x - wx - CELL), Math.max(wy - y, 0, y - wy - CELL))));
  }));
  return field;
}
export const BEAMS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

export function random(seed: number) {
  let state = seed;
  const uniform = (low = 0, high = 1) => {
    state = (state * 48271) % 2147483647;
    return low + ((high - low) * state) / 2147483647;
  };
  const gauss = (sd: number) => {
    const a = uniform(), b = uniform();
    return sd * Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b);
  };
  return { uniform, gauss };
}
type Random = ReturnType<typeof random>;

export const solid = (x: number, y: number) => (MAP[Math.floor(y / CELL)]?.[Math.floor(x / CELL)] ?? '#') === '#';
const distanceAt = (x: number, y: number) => table()[Math.floor(y / FINE)]?.[Math.floor(x / FINE)] ?? 100;

export type Scan = [angle: number, distance: number][];
export function likelihood([x, y, heading]: Pose, scan: Scan) {
  if (solid(x, y)) return 1e-12;
  let w = 1;
  for (const [angle, distance] of scan) {
    const ex = x + distance * Math.cos(heading + angle), ey = y + distance * Math.sin(heading + angle);
    const d = distanceAt(ex, ey);
    w *= 0.95 * Math.exp(-0.5 * (d / 15) ** 2) + 0.05;
  }
  return w;
}

export function scanFrom([x, y, heading]: Pose, rng: Random): Scan {
  const readings: Scan = [];
  for (const angle of BEAMS) {
    const [distance, hit] = beam(MAP, x, y, heading + angle);
    if (hit) readings.push([angle, distance + rng.gauss(4)]);
  }
  return readings;
}

export const move = ([x, y, heading]: Pose, turn: number, forward: number): Pose => {
  const h = heading + turn;
  return [x + forward * Math.cos(h), y + forward * Math.sin(h), h];
};

const EAST = 0, SOUTH = Math.PI / 2, WEST = Math.PI, NORTH = -Math.PI / 2;
export const ROUTE: [turn: number, forward: number][] = [];
let last = WEST;
for (const [bearing, steps] of [[EAST, 11], [SOUTH, 5], [EAST, 7], [NORTH, 8], [WEST, 7], [SOUTH, 3], [WEST, 11]] as const) {
  for (let k = 0; k < steps; k++) { ROUTE.push([bearing - last, 20]); last = bearing; }
}
export const START: Pose = [3 * CELL + CELL / 2, 8 * CELL + CELL / 2, WEST];

function anywhere(rng: Random): Pose {
  for (;;) {
    const x = rng.uniform(20, 460), y = rng.uniform(20, 300);
    if (!solid(x, y)) return [x, y, rng.uniform(-Math.PI, Math.PI)];
  }
}

export interface Result { truth: Pose; odom: Pose; cloud: Pose[]; estimate: [number, number] | null; share: number; error: number | null }

/** 'S' drives one step; 'K' carries the robot 12 steps along the route without telling the filter. */
export function run(actions: string, n = 500, known = false, fresh = 0, seed = 7): Result {
  const world = random(seed), rng = random(seed + 1000);
  let truth = START, odom = START, step = 0;
  let cloud: Pose[] = Array.from({ length: n }, () => (known ? [START[0] + rng.gauss(20), START[1] + rng.gauss(20), START[2] + rng.gauss(0.2)] : anywhere(rng)));
  let result: Result = { truth, odom, cloud, estimate: null, share: 0, error: null };
  for (const action of actions) {
    if (action === 'K') {
      for (let k = 0; k < 12; k++) truth = move(truth, ...ROUTE[step++ % ROUTE.length]!);
      result = { ...result, truth };
      continue;
    }
    const [turn, forward] = ROUTE[step++ % ROUTE.length]!;
    truth = move(truth, turn, forward);
    const seenTurn = turn + world.gauss(0.02), seenForward = forward + 1 + world.gauss(1);
    odom = move(odom, seenTurn, seenForward);
    cloud = cloud.map((p) => {
      const t = seenTurn + rng.gauss(0.05), f = seenForward + rng.gauss(4);
      return move(p, t, f);
    });
    const scan = scanFrom(truth, world);
    const weights = cloud.map((p) => likelihood(p, scan));
    let best = 0, total = 0;
    weights.forEach((w, i) => { total += w; if (w > weights[best]!) best = i; });
    const group = cloud.filter((p) => Math.hypot(p[0] - cloud[best]![0], p[1] - cloud[best]![1]) <= 40);
    const estimate: [number, number] = [group.reduce((a, p) => a + p[0], 0) / group.length, group.reduce((a, p) => a + p[1], 0) / group.length];
    const mark = rng.uniform();
    const picked: Pose[] = [];
    let running = 0, i = 0;
    for (let k = 0; k < n; k++) {
      const target = ((k + mark) / n) * total;
      while (running + weights[i]! < target && i < n - 1) running += weights[i++]!;
      picked.push(cloud[i]!);
    }
    cloud = picked.map((p, k) => (k < Math.round(fresh * n) ? anywhere(rng) : p));
    result = { truth, odom, cloud, estimate, share: group.length / n, error: Math.hypot(estimate[0] - truth[0], estimate[1] - truth[1]) };
  }
  return result;
}
