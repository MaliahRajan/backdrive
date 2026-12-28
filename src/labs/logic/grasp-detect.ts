/** Scores two-finger grasps on flat shapes seen from above (mm). tests/unit/grasp-detect.test.ts checks it against lesson-code/grasp-detection/. */
export type Point = readonly [number, number];
export const SHAPES: Record<'L' | 'block', Point[]> = {
  L: [[20, 20], [90, 20], [90, 40], [40, 40], [40, 90], [20, 90]],
  block: [[60, 55], [85, 55], [85, 80], [60, 80]],
};
export const MU = 0.5;
/** mm each open finger must keep from every shape. */
export const CLEAR = 5;
const rad = Math.PI / 180;
const edges = (s: Point[]) => s.map((a, i) => [a, s[(i + 1) % s.length]!] as const);

export function centreOfArea(shape: Point[]): [number, number] {
  let area = 0, cx = 0, cy = 0;
  for (const [[x1, y1], [x2, y2]] of edges(shape)) {
    const cross = x1 * y2 - x2 * y1;
    area += cross / 2;
    cx += ((x1 + x2) * cross) / 6;
    cy += ((y1 + y2) * cross) / 6;
  }
  return [cx / area, cy / area];
}

/** Strictly inside: a point on an edge is only touching. */
function inside([x, y]: Point, shape: Point[]) {
  let odd = false;
  for (const [[x1, y1], [x2, y2]] of edges(shape)) {
    const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
    if (Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)) < 1e-6) return false;
    if ((y1 > y) !== (y2 > y) && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) odd = !odd;
  }
  return odd;
}

export function distance([x, y]: Point, shape: Point[]) {
  return Math.min(...edges(shape).map(([[x1, y1], [x2, y2]]) => {
    const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
    return Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1));
  }));
}

export interface Grasp { x: number; y: number; angle: number; width: number }
export type Verdict = 'holds' | 'slips' | 'finger lands on object' | 'finger too close' | 'closes on nothing' | 'two objects';
export interface Scored { verdict: Verdict; score: number; name: 'L' | 'block' | null; contacts: Point[]; room: number }

export function scoreGrasp({ x, y, angle, width }: Grasp, clear = CLEAR): Scored {
  const dx = Math.cos(angle * rad), dy = Math.sin(angle * rad);
  const start: Point = [x - (dx * width) / 2, y - (dy * width) / 2], end: Point = [x + (dx * width) / 2, y + (dy * width) / 2];
  const no = (verdict: Verdict): Scored => ({ verdict, score: 0, name: null, contacts: [], room: 0 });
  if ([start, end].some((p) => Object.values(SHAPES).some((s) => inside(p, s)))) return no('finger lands on object');
  const room = Math.min(...[start, end].flatMap((p) => Object.values(SHAPES).map((s) => distance(p, s))));
  if (room < clear - 1e-9) return no('finger too close');
  const ex = end[0] - start[0], ey = end[1] - start[1];
  const hits: { t: number; name: 'L' | 'block'; n: Point }[] = [];
  for (const name of ['L', 'block'] as const) {
    for (const [[x1, y1], [x2, y2]] of edges(SHAPES[name])) {
      const fx = x2 - x1, fy = y2 - y1, denom = ex * fy - ey * fx;
      if (Math.abs(denom) < 1e-9) continue;
      const t = ((x1 - start[0]) * fy - (y1 - start[1]) * fx) / denom;
      const u = ((x1 - start[0]) * ey - (y1 - start[1]) * ex) / denom;
      if (t >= -1e-9 && t <= 1 + 1e-9 && u >= -1e-9 && u < 1 - 1e-9) hits.push({ t, name, n: [-fy / Math.hypot(fx, fy), fx / Math.hypot(fx, fy)] });
    }
  }
  hits.sort((a, b) => a.t - b.t);
  if (hits.length < 2) return no('closes on nothing');
  if (new Set(hits.map((h) => h.name)).size > 1) return no('two objects');
  const first = hits[0]!, last = hits.at(-1)!;
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const a1 = Math.acos(clamp(dx * first.n[0] + dy * first.n[1])) / rad;
  const a2 = Math.acos(clamp(-(dx * last.n[0] + dy * last.n[1]))) / rad;
  const cone = Math.atan(MU) / rad, worst = Math.max(a1, a2);
  const contacts = [first, last].map((h): Point => [start[0] + h.t * ex, start[1] + h.t * ey]);
  if (worst >= cone - 1e-9) return { verdict: 'slips', score: 0, name: null, contacts, room };
  const [mx, my] = centreOfArea(SHAPES[first.name]);
  const far = Math.min(Math.abs((mx - x) * dy - (my - y) * dx), 50);
  return { verdict: 'holds', score: 0.5 * (1 - worst / cone) + 0.5 * (1 - far / 50), name: first.name, contacts, room };
}

/** Which arm of the L a holding grasp is on, if either. */
export function armOf({ verdict, name, contacts }: Scored): 'upright' | 'flat' | null {
  if (verdict !== 'holds' || name !== 'L') return null;
  const x = (contacts[0]![0] + contacts[1]![0]) / 2, y = (contacts[0]![1] + contacts[1]![1]) / 2;
  return x < 40 && y > 40 ? 'upright' : x > 40 && y < 40 ? 'flat' : null;
}

/** Of 27 slightly moved copies (6 mm, 10 degrees), how many still hold. A copy needs no spare room. */
export function nudged({ x, y, angle, width }: Grasp) {
  let held = 0;
  for (const dx of [-6, 0, 6]) for (const dy of [-6, 0, 6]) for (const da of [-10, 0, 10]) {
    if (scoreGrasp({ x: x + dx, y: y + dy, angle: angle + da, width }, 0.1).verdict === 'holds') held++;
  }
  return held;
}

/** The search in 03_propose.py: every candidate, ranked by nudged copies that hold and then by score, the best `n` 20 mm or more apart. */
export function propose(n = 4) {
  const counts: Partial<Record<Verdict, number>> = {};
  const good: (Grasp & Scored & { held: number })[] = [];
  for (let x = 5; x <= 105; x += 5) for (let y = 5; y <= 105; y += 5) for (let angle = 0; angle < 180; angle += 15) {
    const g = { x, y, angle, width: 40 }, s = scoreGrasp(g);
    counts[s.verdict] = (counts[s.verdict] ?? 0) + 1;
    if (s.verdict === 'holds') good.push({ ...g, ...s, held: nudged(g) });
  }
  const round = (v: number) => Math.round(v * 1e6);
  const kept: typeof good = [];
  for (const g of [...good].sort((a, b) => b.held - a.held || round(b.score) - round(a.score))) {
    if (kept.length < n && kept.every((k) => Math.hypot(g.x - k.x, g.y - k.y) >= 20)) kept.push(g);
  }
  return { counts, kept };
}
