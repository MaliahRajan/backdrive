/** The two-room flat of the planning lessons. tests/unit/planning.test.ts checks it against lesson-code/. */

export const CELL = 20;
export const MAP = [
  '########################',
  '#.......###.#.....######',
  '#...........#.....######',
  '#...........#.....######',
  '#...###.....#..........#',
  '#...###.....#..........#',
  '#...........#..........#',
  '#...............####...#',
  '#..................#...#',
  '#..................#...#',
  '#...........#......#...#',
  '#...........#...####...#',
  '#..#####....#..........#',
  '#..#####....#..........#',
  '#...........#..........#',
  '########################',
];
export type Square = [col: number, row: number];

/** Is any wall or furniture square within `radius` cm of the centre of this square? Touching counts. */
export function tooClose(col: number, row: number, radius: number) {
  const x = col * CELL + CELL / 2, y = row * CELL + CELL / 2;
  return MAP.some((line, r) => [...line].some((mark, c) => {
    if (mark !== '#') return false;
    const dx = Math.max(c * CELL - x, 0, x - (c + 1) * CELL);
    const dy = Math.max(r * CELL - y, 0, y - (r + 1) * CELL);
    return dx * dx + dy * dy <= radius * radius;
  }));
}

/** '#' solid, '+' too close for the centre of a round robot, '.' free. */
export const grow = (radius: number) => MAP.map((line, row) => [...line].map((mark, col) => (mark === '#' ? '#' : tooClose(col, row, radius) ? '+' : '.')).join(''));

export const free = (grid: string[], [col, row]: Square) => grid[row]?.[col] === '.';

/** Up, right, down, left: the same order as the lesson programs, so ties break the same way. */
export const neighbours = (grid: string[], [col, row]: Square) =>
  ([[col, row - 1], [col + 1, row], [col, row + 1], [col - 1, row]] as Square[]).filter((s) => free(grid, s));

/** Can the robot's centre still get from the left room to the right room? */
export function joined(grid: string[]) {
  const waiting: Square[] = [];
  grid.forEach((line, row) => [...line].forEach((mark, col) => { if (mark === '.' && col < 12) waiting.push([col, row]); }));
  const seen = new Set(waiting.map(String));
  while (waiting.length) {
    const square = waiting.pop()!;
    if (square[0] > 12) return true;
    for (const step of neighbours(grid, square)) if (!seen.has(String(step))) { seen.add(String(step)); waiting.push(step); }
  }
  return false;
}
