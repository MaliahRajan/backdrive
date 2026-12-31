/** A drone as a point that the controller can push any way, up to a limit. Metres and seconds. */
export const G = 9.8, HEAVY = 1.15, MAX_TILT = 0.5;
export type V = [number, number, number];
export const HOOPS: V[] = [[2.5, 1.5, 0], [4, 2.2, -2.5], [0.5, 2.8, -3]];
export interface Gains { kp: number; kd: number; ki: number }
export interface Drone { p: V; v: V; target: V; sum: V; wind: boolean; time: number; steady: number; windHeld: number; hoop: number }
export const drone = (): Drone => ({ p: [0, 0, 0], v: [0, 0, 0], target: [0, 1, 0], sum: [0, 0, 0], wind: false, time: 0, steady: 0, windHeld: 0, hoop: 0 });
const limit = (v: number, to: number) => Math.max(-to, Math.min(to, v));

/** The controller thinks the drone weighs 1 kg. It weighs more, which is what the I term has to find. */
export function step(s: Drone, g: Gains, dt: number) {
  s.time += dt;
  const gust = s.wind ? 1.6 + 0.7 * Math.sin(s.time * 1.7) : 0;
  const want = ([0, 1, 2] as const).map((i) => {
    const error = s.target[i] - s.p[i];
    s.sum[i] = limit(s.sum[i] + error * dt, 8 / Math.max(g.ki, 0.1));
    return g.kp * error - g.kd * s.v[i] + g.ki * s.sum[i];
  }) as V;
  const side = G * Math.tan(MAX_TILT);
  const thrust: V = [limit(want[0], side), Math.max(0, Math.min(2 * G, G + want[1])), limit(want[2], side)];
  const acc: V = [(thrust[0] + gust) / HEAVY, thrust[1] / HEAVY - G, thrust[2] / HEAVY];
  const before: V = [...s.p];
  for (const i of [0, 1, 2] as const) {
    s.v[i] += acc[i] * dt;
    s.p[i] += s.v[i] * dt;
  }
  if (s.p[1] < 0) { s.p[1] = 0; s.v = [0, 0, 0]; }
  // Through the hoop: crossing its plane (facing along x) within 45 cm of the middle.
  const hoop = HOOPS[s.hoop];
  if (hoop && (before[0] - hoop[0]) * (s.p[0] - hoop[0]) <= 0 && before[0] !== s.p[0] && Math.hypot(s.p[1] - hoop[1], s.p[2] - hoop[2]) < 0.45) s.hoop++;
  const off = Math.hypot(s.target[0] - s.p[0], s.target[1] - s.p[1], s.target[2] - s.p[2]);
  s.steady = !s.wind && off < 0.05 ? s.steady + dt : 0;
  s.windHeld = s.wind && off < 0.15 ? s.windHeld + dt : 0;
}
export const off = (s: Drone) => Math.hypot(s.target[0] - s.p[0], s.target[1] - s.p[1], s.target[2] - s.p[2]);
export const hovered = (s: Drone) => s.steady >= 3;
export const flewAll = (s: Drone) => s.hoop >= HOOPS.length;
export const heldInWind = (s: Drone) => s.windHeld >= 5;
