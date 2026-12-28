/** The simulated joint of lesson-code/gravity-compensation/_joint.py. tests/unit/eom.test.ts checks it. */
const J = 0.02, B = 0.05;
export const MGL = 0.981, FRICTION = 0.08;
const rad = (d: number) => (d * Math.PI) / 180;

/** One creep test: the motor torque at which the arm starts to move, direction +1 up or -1 down. */
export interface Reading { deg: number; direction: 1 | -1; torque: number }
export const creep = (deg: number, direction: 1 | -1): Reading => ({
  deg, direction, torque: MGL * Math.cos(rad(deg)) + direction * FRICTION + 0.01 * Math.sin(3 * rad(deg)),
});

/** Least squares for the one number g in torque = g cos(angle). */
export function fit(readings: Reading[]): number | null {
  let top = 0, bottom = 0;
  for (const r of readings) {
    const c = Math.cos(rad(r.deg));
    top += c * r.torque;
    bottom += c * c;
  }
  return bottom ? top / bottom : null;
}

/** Release at level with `estimate * cos(angle)` sent by the motor; angle in degrees after `seconds`. */
export function letGo(estimate: number, payloadGrams = 0, seconds = 1, dt = 0.0005): number {
  const extra = (payloadGrams / 1000) * 9.81 * 0.2;
  const inertia = J + (extra * 0.2) / 9.81;
  let q = 0, w = 0;
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    const push = estimate * Math.cos(q) - (MGL + extra) * Math.cos(q) - B * w;
    if (w === 0 && Math.abs(push) <= FRICTION) continue;
    let next = w + ((push - FRICTION * Math.sign(w !== 0 ? w : push)) / inertia) * dt;
    if (w * next < 0) next = 0;
    w = next;
    q += w * dt;
  }
  return (q * 180) / Math.PI;
}
