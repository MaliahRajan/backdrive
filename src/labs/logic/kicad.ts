/** IPC-2221 external-layer trace width: I = k·dT^0.44·A^0.725, A in mil². */
export function minWidthMm(amps: number, riseC = 10, copperOz = 1): number {
  const area = Math.pow(amps / (0.048 * Math.pow(riseC, 0.44)), 1 / 0.725);
  const widthMil = area / (1.378 * copperOz);
  return widthMil * 0.0254;
}
export interface Pt { x: number; y: number }
function segPoint(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
const side = (a: Pt, b: Pt, c: Pt) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
export function segDistance(a: Pt, b: Pt, c: Pt, d: Pt): number {
  if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return 0;
  return Math.min(segPoint(a, c, d), segPoint(b, c, d), segPoint(c, a, b), segPoint(d, a, b));
}
/** Smallest copper-to-copper gap between two polyline traces. */
export function gapMm(a: Pt[], widthA: number, b: Pt[], widthB: number): number {
  let best = Infinity;
  for (let i = 1; i < a.length; i++)
    for (let j = 1; j < b.length; j++) best = Math.min(best, segDistance(a[i - 1]!, a[i]!, b[j - 1]!, b[j]!));
  return best - (widthA + widthB) / 2;
}
/** Smallest gap between a trace and the other net's round pads. */
export function padGapMm(trace: Pt[], width: number, pads: Pt[], radius: number): number {
  let best = Infinity;
  for (const p of pads)
    for (let i = 1; i < trace.length; i++) best = Math.min(best, segPoint(p, trace[i - 1]!, trace[i]!));
  return best - radius - width / 2;
}
