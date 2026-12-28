/** Images as numbers, and finding a colour. tests/unit/img.test.ts checks these against lesson-code/. */

export type Bgr = [number, number, number];
const clip = (v: number) => Math.max(0, Math.min(255, Math.floor(v + 0.5)));
/** Grey level of a pixel, with OpenCV's weights. */
export const grey = ([b, g, r]: Bgr) => clip(0.114 * b + 0.587 * g + 0.299 * r);

export const W = 16, H = 12;
export const isBall = (row: number, col: number) => Math.hypot(col - 10, row - 6) <= 3.2;
/** The light arriving at each pixel: an orange ball, shaded towards its edge, on a grey floor. */
export function light(row: number, col: number): Bgr {
  if (!isBall(row, col)) return [70 + 4 * row, 70 + 4 * row, 70 + 4 * row];
  const shade = 1 - 0.06 * Math.hypot(col - 10, row - 6);
  return [30 * shade, 130 * shade, 230 * shade];
}

export interface Shot { exposure: number; offset: number; noise: number }
/** `camera` is what the sensor saves (clipped to 0..255); `image` is that after adding `offset` in software. */
export function shoot({ exposure, offset, noise }: Shot) {
  let seed = 7;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const camera: Bgr[][] = Array.from({ length: H }, (_, row) => Array.from({ length: W }, (_, col) =>
    light(row, col).map((v) => clip(v * exposure + Math.floor(rand() * (2 * noise + 1)) - noise)) as Bgr));
  const image = camera.map((line) => line.map((p) => p.map((v) => clip(v + offset)) as Bgr));
  return { camera, image };
}

/** What the picture shows, and whether the outlined pixel points at it. */
export function inspect(s: Shot, row: number, col: number) {
  const { camera, image } = shoot(s);
  let clipped = 0, ballMin = 256;
  let redClipped = true;
  image.forEach((line, y) => line.forEach((p, x) => {
    if (camera[y]![x]!.includes(255)) clipped++;
    if (isBall(y, x)) {
      ballMin = Math.min(ballMin, grey(p));
      if (camera[y]![x]![2] !== 255) redClipped = false;
    }
  }));
  const onBall = isBall(row, col);
  return {
    clipped,
    clip: onBall && camera[row]![col]![2] === 255,
    lost: onBall && redClipped && s.offset < 0,
    confused: !onBall && s.noise > 0 && s.exposure <= 1 && s.offset === 0 && grey(image[row]![col]!) > ballMin,
  };
}

/* The colour lab of the filtering lesson: a ball and a cardboard box under a lamp. */
export const CW = 32, CH = 24;
export const LAMPS = { white: [1, 1, 1], warm: [0.6, 0.8, 1], cool: [1, 0.9, 0.7] } as const;
export interface Room { bright: number; lamp: keyof typeof LAMPS; ball: number; low: number; high: number; vmin: number }
export const room: Room = { bright: 1, lamp: 'white', ball: 22, low: 5, high: 20, vmin: 120 };

const onBall = (x: number, y: number, bx: number) => Math.hypot(x - bx, y - 16) <= 4;
export function colourScene({ bright, lamp, ball }: Pick<Room, 'bright' | 'lamp' | 'ball'>): Bgr[][] {
  return Array.from({ length: CH }, (_, y) => Array.from({ length: CW }, (_, x) => {
    const c: Bgr = onBall(x, y, ball) ? [30, 130, 230] : x >= 12 && x < 24 && y >= 1 && y < 10 ? [70, 170, 190] : [95, 95, 95];
    return c.map((v, i) => clip(v * bright * LAMPS[lamp][i]!)) as Bgr;
  }));
}

/** OpenCV's 8-bit HSV: hue 0..179, saturation and value 0..255. */
export function hsv([b, g, r]: Bgr): [number, number, number] {
  const v = Math.max(b, g, r), d = v - Math.min(b, g, r);
  let h = !d ? 0 : v === r ? (60 * (g - b)) / d : v === g ? 120 + (60 * (b - r)) / d : 240 + (60 * (r - g)) / d;
  if (h < 0) h += 360;
  return [Math.round(h / 2) % 180, v ? Math.round((255 * d) / v) : 0, v];
}

/** Mask, then keep the largest group of touching white pixels (diagonals count), then its centre. */
export function track(s: Room) {
  const image = colourScene(s);
  const mask = image.map((line) => line.map((p) => { const [h, sat, v] = hsv(p); return h >= s.low && h <= s.high && sat >= 120 && v >= s.vmin; }));
  const seen = mask.map((line) => line.map(() => false));
  let best: [number, number][] = [];
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      if (!mask[y]![x] || seen[y]![x]) continue;
      const blob: [number, number][] = [[x, y]];
      seen[y]![x] = true;
      for (let i = 0; i < blob.length; i++) {
        const [cx, cy] = blob[i]!;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if (mask[ny]?.[nx] && !seen[ny]![nx]) { seen[ny]![nx] = true; blob.push([nx, ny]); }
        }
      }
      if (blob.length > best.length) best = blob;
    }
  if (!best.length) return { image, mask, x: null, y: null, steer: null, onBall: false };
  const x = best.reduce((a, p) => a + p[0], 0) / best.length, y = best.reduce((a, p) => a + p[1], 0) / best.length;
  return { image, mask, x, y, steer: (x - CW / 2) / (CW / 2), onBall: onBall(x, y, s.ball) };
}
