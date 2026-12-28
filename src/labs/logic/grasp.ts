/** Two-finger grasp geometry. tests/unit/grasp.test.ts checks it against lesson-code/grasp-geometry/. */
const rad = Math.PI / 180;

/** A block 40 mm wide at height 0 whose two side faces lean in towards the top by `taper` degrees. */
export const halfWidth = (h: number, taper: number) => 20 - h * Math.tan(taper * rad);

/** Degrees between the joining line and each face's inward normal. */
export function contactAngles(taper: number, hl: number, hr: number): [number, number] {
  const x1 = -halfWidth(hl, taper), x2 = halfWidth(hr, taper);
  const length = Math.hypot(x2 - x1, hr - hl);
  const ux = (x2 - x1) / length, uy = (hr - hl) / length;
  const c = Math.cos(taper * rad), s = Math.sin(taper * rad);
  return [Math.acos(Math.min(1, ux * c - uy * s)) / rad, Math.acos(Math.min(1, ux * c + uy * s)) / rad];
}
export const coneAngle = (mu: number) => Math.atan(mu) / rad;
/** Force closure in the plane: the line between the contacts lies strictly inside both cones. */
export const closes = (taper: number, hl: number, hr: number, mu: number) => Math.max(...contactAngles(taper, hl, hr)) < coneAngle(mu) - 1e-9;
