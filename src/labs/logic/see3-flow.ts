/** Camera motion from matched points. tests/unit/see3-flow.test.ts compares it with lesson-code/visual-odometry/03_search.py. */
export const F = 400, COUNT = 36, BOX_FROM = 22;
type Vec = [number, number, number];
type Pair = [number, number];

export interface Move { turn: number; distance: number; direction: number; size: number; box: boolean }

function lehmer(seed: number) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }
const rad = (d: number) => (d * Math.PI) / 180;
/** A point (x right, y down, z forward) as seen after turning the camera right. */
const turned = ([x, y, z]: Vec, turn: number): Vec => {
  const c = Math.cos(rad(turn)), s = Math.sin(rad(turn));
  return [c * x - s * z, y, s * x + c * z];
};

/** Pixels, measured from the centre, of the points before and after the move. */
export function matches({ turn, distance, direction, size, box }: Move) {
  const r = lehmer(7);
  const points = Array.from({ length: COUNT }, (_, i): Vec => {
    let p: Vec = [6 * r() - 3, 2.4 * r() - 1.2, 3 + 5 * r()];
    if (box && i >= BOX_FROM) p = [p[0] * 0.3 + 0.4, p[1] * 0.5, 3 + (p[2] - 3) * 0.2];
    return [p[0] * size, p[1] * size, p[2] * size];
  });
  const sx = distance * Math.sin(rad(direction)), sz = distance * Math.cos(rad(direction));
  const after = points.map(([x, y, z], i) => turned([x + (box && i >= BOX_FROM ? 0.3 * size : 0) - sx, y + (box && i >= BOX_FROM ? 0.25 * size : 0), z - sz], turn));
  const noise = lehmer(19);
  const see = (list: Vec[]) => list.map(([x, y, z]): Pair => { const a = 0.4 * noise() - 0.2, b = 0.4 * noise() - 0.2; return [(F * x) / z + a, (F * y) / z + b]; });
  return { one: see(points), two: see(after) };
}

/** For each match, pixels between the second point and the line it should lie on. */
export function misses(one: Pair[], two: Pair[], turn: number, direction: number): number[] {
  const unit: Vec = [Math.sin(rad(direction)), 0, Math.cos(rad(direction))];
  const t = turned(unit, turn).map((v) => -v) as Vec;
  return one.map(([u, v], i) => {
    const a = turned([u / F, v / F, 1], turn); // the first ray, in the second camera's directions
    const line: Vec = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]];
    const [x, y] = two[i]!;
    return (F * ((x / F) * line[0] + (y / F) * line[1] + line[2])) / Math.hypot(line[0], line[1]);
  });
}

/** Matching rays that cross in front of both cameras, minus those that cross behind. */
function ahead(one: Pair[], two: Pair[], turn: number, direction: number) {
  const t = turned([Math.sin(rad(direction)), 0, Math.cos(rad(direction))], turn).map((v) => -v) as Vec;
  const dot = (p: Vec, q: Vec) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const near = misses(one, two, turn, direction).map((m) => Math.abs(m) < 1);
  const any = near.includes(true);
  let votes = 0;
  one.forEach(([u, v], i) => {
    if (any && !near[i]) return;
    const a = turned([u / F, v / F, 1], turn), b: Vec = [two[i]![0] / F, two[i]![1] / F, 1];
    const aa = dot(a, a), bb = dot(b, b), ab = dot(a, b), det = aa * bb - ab * ab;
    if (det < 1e-12) return;
    const z2 = (aa * dot(b, t) - ab * dot(a, t)) / det, z1 = (ab * dot(b, t) - bb * dot(a, t)) / det;
    if (z1 > 0 && z2 > 0) votes++;
    else if (z1 < 0 && z2 < 0) votes--;
  });
  return votes;
}

export type Rule = 'all' | 'count';
export function estimate(one: Pair[], two: Pair[], rule: Rule) {
  let best = { turn: 0, direction: 0, agree: 0, first: Infinity, second: Infinity };
  for (let k = -24; k <= 24; k++) {
    for (let j = -45; j < 45; j++) { // half a circle: a step and its reverse draw the same lines
      const d = misses(one, two, k * 0.5, j * 2);
      let agree = 0, near = 0, all = 0;
      for (const m of d) { all += m * m; if (Math.abs(m) < 1) { agree++; near += m * m; } }
      const first = rule === 'all' ? 0 : -agree, second = rule === 'all' ? all : near;
      if (first < best.first || (first === best.first && second < best.second)) best = { turn: k * 0.5, direction: j * 2, agree, first, second };
    }
  }
  const reverse = best.direction > 0 ? best.direction - 180 : best.direction + 180;
  const direction = ahead(one, two, best.turn, best.direction) < 0 ? reverse : best.direction;
  return { turn: best.turn, direction, agree: best.agree };
}
