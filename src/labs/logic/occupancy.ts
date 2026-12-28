/** Occupancy grid mapping of the flat. Matches lesson-code/occupancy-maps. */
import { CELL, MAP, type Square } from './flat';

export const HIT = Math.log(0.7 / 0.3);
export const MISS = Math.log(0.4 / 0.6);
export const SPOTS: Record<string, Square> = { A: [3, 9], B: [9, 3], C: [15, 6], D: [20, 12] };
export const BOX: Square = [6, 9];
/** One press of a scan button adds this many sweeps. */
export const SWEEPS = 3;

export const withBox = (box: boolean) => (box ? MAP.map((line, r) => (r === BOX[1] ? line.slice(0, BOX[0]) + '#' + line.slice(BOX[0] + 1) : line)) : MAP);

/** Walk out from (x, y) in 2 cm steps until a solid square. */
export function beam(world: string[], x: number, y: number, angle: number, reach = 250): [distance: number, hit: boolean] {
  for (let d = 2; d <= reach; d += 2) {
    if (world[Math.floor((y + d * Math.sin(angle)) / CELL)]![Math.floor((x + d * Math.cos(angle)) / CELL)] === '#') return [d, true];
  }
  return [reach, false];
}

export type Grid = Map<string, number>;

/** `shift`: the robot believes it is this many squares to the right of where it is. */
export function scan(world: string[], grid: Grid, spot: string, shift = 0, limit = 3.5) {
  const [col, row] = SPOTS[spot]!;
  const x = col * CELL + CELL / 2, y = row * CELL + CELL / 2;
  const passed = new Set<string>(), ends = new Set<string>();
  const key = (d: number, a: number) => `${Math.floor((x + shift * CELL + d * Math.cos(a)) / CELL)},${Math.floor((y + d * Math.sin(a)) / CELL)}`;
  for (let i = 0; i < 90; i++) {
    const a = ((4 * i + 2) * Math.PI) / 180;
    const [distance, hit] = beam(world, x, y, a);
    for (let d = 0; d < distance; d += 2) passed.add(key(d, a));
    if (hit) ends.add(key(distance, a));
  }
  for (const cell of new Set([...passed, ...ends])) {
    const [c, r] = cell.split(',').map(Number) as Square;
    if (MAP[r]?.[c] === undefined) continue;
    const l = (grid.get(cell) ?? 0) + (ends.has(cell) ? HIT : MISS);
    grid.set(cell, Math.max(-limit, Math.min(limit, l)));
  }
}

export const probability = (l: number) => 1 - 1 / (1 + Math.exp(l));
export const mark = (grid: Grid, col: number, row: number) => {
  const p = probability(grid.get(`${col},${row}`) ?? 0);
  return p >= 0.65 ? '#' : p <= 0.25 ? '.' : '?';
};

export function count(grid: Grid) {
  let right = 0, wrong = 0;
  MAP.forEach((line, row) => [...line].forEach((truth, col) => {
    const m = mark(grid, col, row);
    if (m !== '?') m === truth ? right++ : wrong++;
  }));
  return { right, wrong };
}

/** Actions: 'box' puts the box in or takes it out; 'A0' scans from A; 'A2' scans from A believing it is 2 squares right. */
export function replay(history: string[], clamp: boolean) {
  const grid: Grid = new Map();
  let box = false, boxSeen = false, cleared = false;
  for (const action of history) {
    if (action === 'box') { box = !box; continue; }
    for (let k = 0; k < SWEEPS; k++) scan(withBox(box), grid, action[0]!, Number(action.slice(1)), clamp ? 3.5 : 100);
    const m = mark(grid, ...BOX);
    if (box && m === '#') boxSeen = true;
    cleared = boxSeen && !box && m === '.';
  }
  return { grid, box, boxSeen, cleared, ...count(grid) };
}
