/** Small versions of three OpenCV operations on a greyscale image. */
export interface Img { w: number; h: number; d: Float32Array }
export const make = (w: number, h: number): Img => ({ w, h, d: new Float32Array(w * h) });
const at = (m: Img, x: number, y: number) =>
  m.d[Math.max(0, Math.min(m.h - 1, y)) * m.w + Math.max(0, Math.min(m.w - 1, x))]!;
export function boxBlur(m: Img, r: number): Img {
  if (r < 1) return m;
  const out = make(m.w, m.h), n = (2 * r + 1) ** 2;
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      let s = 0;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) s += at(m, x + i, y + j);
      out.d[y * m.w + x] = s / n;
    }
  return out;
}
export function threshold(m: Img, t: number): Img {
  const out = make(m.w, m.h);
  m.d.forEach((v, i) => (out.d[i] = v > t ? 255 : 0));
  return out;
}
export function sobel(m: Img): Img {
  const out = make(m.w, m.h);
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const gx = at(m, x + 1, y - 1) + 2 * at(m, x + 1, y) + at(m, x + 1, y + 1) - at(m, x - 1, y - 1) - 2 * at(m, x - 1, y) - at(m, x - 1, y + 1);
      const gy = at(m, x - 1, y + 1) + 2 * at(m, x, y + 1) + at(m, x + 1, y + 1) - at(m, x - 1, y - 1) - 2 * at(m, x, y - 1) - at(m, x + 1, y - 1);
      out.d[y * m.w + x] = Math.min(255, Math.hypot(gx, gy));
    }
  return out;
}
/** Centre of the white pixels, as cv.moments would give it. */
export function centroid(m: Img): { x: number; y: number; n: number } | null {
  let sx = 0, sy = 0, n = 0;
  m.d.forEach((v, i) => { if (v > 127) { sx += i % m.w; sy += Math.floor(i / m.w); n++; } });
  return n ? { x: sx / n, y: sy / n, n } : null;
}
