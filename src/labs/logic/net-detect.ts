/** Box arithmetic of lesson-code/learned-detection/_scene.py, applied to the windows its detectors found. */
import { DETECTIONS } from './net-detections';
import { TRUTH } from './net-scenes';

export type Picture = keyof typeof TRUTH;
export type Model = keyof typeof DETECTIONS;
/** Left, top, right, bottom in pixels. */
export type Box = [number, number, number, number];
export interface Found { score: number; box: Box }
export interface Setting { scene: Picture; model: Model; keep: number; limit: number; ran: boolean }

const square = (left: number, top: number): Box => [left, top, left + 9, top + 9];

export function iou(a: Box, b: Box) {
  const both = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const area = (r: Box) => (r[2] - r[0]) * (r[3] - r[1]);
  return both / (area(a) + area(b) - both);
}

/** `found` must be in order of score, best first. */
export function suppress(found: Found[], limit: number) {
  const kept: Found[] = [];
  for (const f of found) if (kept.every((k) => iou(f.box, k.box) <= limit)) kept.push(f);
  return kept;
}

export function run({ scene, model, keep, limit }: Setting) {
  const found = DETECTIONS[model][scene].filter(([s]) => s > keep).map(([score, l, t]) => ({ score, box: square(l, t) }));
  const kept = suppress(found, limit);
  const free = TRUTH[scene].map(([l, t]) => square(l, t));
  let hits = 0;
  for (const { box } of kept) {
    let best = -1;
    free.forEach((t, i) => { if (best < 0 || iou(box, t) > iou(box, free[best]!)) best = i; });
    if (best >= 0 && iou(box, free[best]!) >= 0.5) { free.splice(best, 1); hits++; }
  }
  return { found: found.length, kept, hits, extras: kept.length - hits, misses: free.length };
}
