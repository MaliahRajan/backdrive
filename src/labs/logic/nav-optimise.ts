/** Gradient descent on a whole path past a round table. Matches lesson-code/trajectory-optimisation/. Lengths in cm. */
export type Point = [number, number];
export type Guess = 'straight' | 'above' | 'below';
export const START: Point = [40, 100], GOAL: Point = [200, 100], TABLE: Point = [110, 100], REACH = 51, MARGIN = 5;

export function guess(kind: Guess, pieces: number): Point[] {
  const via: Point = { straight: [120, 100], above: [120, 40], below: [120, 160] }[kind] as Point;
  return Array.from({ length: pieces + 1 }, (_, i): Point => {
    const u = i / pieces;
    const [a, b, s] = u <= 0.5 ? [START, via, 2 * u] : [via, GOAL, 2 * u - 1];
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
  });
}

export function costAndSlope(path: Point[], smooth: number, weight: number) {
  let cost = 0;
  const slope: Point[] = path.map(() => [0, 0]);
  for (let i = 0; i < path.length - 1; i++) {
    for (const k of [0, 1] as const) {
      const gap = path[i + 1]![k] - path[i]![k];
      cost += gap * gap;
      slope[i]![k] -= 2 * gap;
      slope[i + 1]![k] += 2 * gap;
    }
  }
  for (let i = 1; i < path.length - 1; i++) {
    for (const k of [0, 1] as const) {
      const bend = path[i - 1]![k] - 2 * path[i]![k] + path[i + 1]![k];
      cost += smooth * bend * bend;
      slope[i - 1]![k] += 2 * smooth * bend;
      slope[i]![k] -= 4 * smooth * bend;
      slope[i + 1]![k] += 2 * smooth * bend;
    }
  }
  path.forEach(([x, y], i) => {
    const dx = x - TABLE[0], dy = y - TABLE[1];
    const d = Math.sqrt(dx * dx + dy * dy);
    const depth = REACH + MARGIN - d;
    if (depth > 0) {
      cost += weight * depth * depth;
      if (d > 0) {
        slope[i]![0] -= (2 * weight * depth * dx) / d;
        slope[i]![1] -= (2 * weight * depth * dy) / d;
      }
    }
  });
  return { cost, slope };
}

/** Stops early, with fine false, once a point has flown far away. */
export function descend(start: Point[], { smooth = 1, weight = 2, step = 0.02, rounds = 2000 } = {}) {
  const path = start.map((p): Point => [...p]);
  for (let r = 0; r < rounds; r++) {
    const { slope } = costAndSlope(path, smooth, weight);
    for (let i = 1; i < path.length - 1; i++) {
      path[i] = [path[i]![0] - step * slope[i]![0], path[i]![1] - step * slope[i]![1]];
      if (Math.abs(path[i]![0]) > 10000 || Math.abs(path[i]![1]) > 10000) return { path, fine: false };
    }
  }
  return { path, fine: true };
}

/** False if one more step still moves some point by more than half a millimetre: the path is jumping to and fro. */
export function isSettled(path: Point[], weight: number, step: number) {
  const next = descend(path, { weight, step, rounds: 1 }).path;
  return path.every((p, i) => Math.hypot(next[i]![0] - p[0], next[i]![1] - p[1]) <= 0.05);
}

export const length = (path: Point[]) => path.slice(1).reduce((s, b, i) => s + Math.sqrt((b[0] - path[i]![0]) ** 2 + (b[1] - path[i]![1]) ** 2), 0);
export const gapAtPoints = (path: Point[]) => Math.min(...path.map(([x, y]) => Math.sqrt((x - TABLE[0]) ** 2 + (y - TABLE[1]) ** 2))) - REACH;
export function gapAlongLine(path: Point[]) {
  let best = 1e9;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i]!, b = path[i + 1]!;
    const abx = b[0] - a[0], aby = b[1] - a[1], size = abx * abx + aby * aby;
    const t = Math.max(0, Math.min(1, size === 0 ? 0 : ((TABLE[0] - a[0]) * abx + (TABLE[1] - a[1]) * aby) / size));
    best = Math.min(best, Math.sqrt((a[0] + t * abx - TABLE[0]) ** 2 + (a[1] + t * aby - TABLE[1]) ** 2));
  }
  return best - REACH;
}
