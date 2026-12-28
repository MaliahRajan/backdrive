/** A wheeled base parking at a table, seen from above. Mirrors lesson-code/mobile-manipulation/_cell.py. */
export const BASE = 0.15, EDGE = 0.08, NEAR = 0.12, FAR = 0.35, CLEARANCE = 0.01;

export interface Park { standoff: number; tolerance: number; heading: number; look: boolean }
export interface Drive { ex: number; ey: number; turn: number; result: 'hit' | 'short' | 'reach' | 'grasp' }

export function park({ standoff, tolerance, heading, look }: Park, drives = 50, seed = 1) {
  let state = (seed * 1000003) % 2147483647;
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) next();
  const list: Drive[] = [];
  let hit = 0, reach = 0, grasp = 0;
  for (let i = 0; i < drives; i++) {
    const ex = (2 * next() - 1) * tolerance, ey = (2 * next() - 1) * tolerance;
    const turn = (((2 * next() - 1) * heading) * Math.PI) / 180;
    const ahead = standoff + ey, side = -ex;
    let result: Drive['result'] = 'short';
    if (ahead - EDGE < BASE) { hit++; result = 'hit'; }
    else {
      const right = side * Math.cos(turn) + ahead * Math.sin(turn);
      const front = -side * Math.sin(turn) + ahead * Math.cos(turn);
      const r = Math.hypot(right, front);
      if (r >= NEAR && r <= FAR) {
        reach++; result = 'reach';
        if (look || Math.hypot(right, front - standoff) <= CLEARANCE) { grasp++; result = 'grasp'; }
      }
    }
    list.push({ ex, ey, turn, result });
  }
  return { hit, reach, grasp, list };
}
