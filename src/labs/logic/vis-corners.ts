/** Which small windows of a picture can be found again. tests/unit/vis.test.ts checks this against lesson-code/edges-features. */

export const W = 48, H = 36, R = 3, STEP = 2;

/** Floor 50, a large bright square, two identical small squares and a long bar. */
export function grey(x: number, y: number): number {
  if (x >= 8 && x < 22 && y >= 8 && y < 22) return 200;
  if ((x >= 30 && x < 36 && y >= 6 && y < 12) || (x >= 38 && x < 44 && y >= 18 && y < 24)) return 160;
  if (y >= 28 && y < 32) return 120;
  return 50;
}

export type Grey = (x: number, y: number) => number;

/** Sum of squared differences between the window at (x, y) and the one at (x + dx, y + dy). */
export function change(img: Grey, x: number, y: number, dx: number, dy: number, r = R) {
  let sum = 0;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) sum += (img(x + i, y + j) - img(x + dx + i, y + dy + j)) ** 2;
  return sum;
}

export const MOVES: [string, number, number][] = [
  ['right', 1, 0], ['left', -1, 0], ['down', 0, 1], ['up', 0, -1],
  ['down right', 1, 1], ['down left', -1, 1], ['up right', 1, -1], ['up left', -1, -1],
];

export type Kind = 'flat' | 'edge' | 'corner';

export function look(x: number, y: number) {
  const changes = MOVES.map(([, dx, dy]) => change(grey, x, y, dx * STEP, dy * STEP));
  const least = Math.min(...changes), most = Math.max(...changes);
  /* A window of one grey is flat where it stands, even if a move brings a shape into view. */
  let plain = true;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (grey(x + i, y + j) !== grey(x, y)) plain = false;
  const kind: Kind = plain ? 'flat' : least === 0 ? 'edge' : 'corner';
  /* A twin is a window at least a window's width away with exactly the same pixels. */
  let twin: [number, number] | null = null;
  for (let v = R; v < H - R && !twin; v++)
    for (let u = R; u < W - R; u++)
      if ((Math.abs(u - x) > 2 * R || Math.abs(v - y) > 2 * R) && change(grey, x, y, u - x, v - y) === 0) { twin = [u, v]; break; }
  return { changes, least, most, kind, twin };
}
