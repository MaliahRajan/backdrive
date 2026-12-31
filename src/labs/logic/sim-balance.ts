/** A two-wheeled robot that balances: an upside-down pendulum on a moving base. SI units, radians. */
export const G = 9.8, LENGTH = 0.3, LIMIT = 8, FALL = 0.8;
export interface Gains { kp: number; kd: number; kx: number; kv: number }
export interface Balancer { x: number; v: number; tilt: number; rate: number; time: number; up: number; pushes: number; sincePush: number; still: number; fallen: boolean }
export const balancer = (): Balancer => ({ x: 0, v: 0, tilt: 0.05, rate: 0, time: 0, up: 0, pushes: 0, sincePush: 0, still: 0, fallen: false });

/** The controller asks the wheels for an acceleration: lean and lean rate, then distance and speed from home. */
export const command = (s: Balancer, g: Gains) => Math.max(-LIMIT, Math.min(LIMIT, g.kp * s.tilt + g.kd * s.rate + g.kx * s.x + g.kv * s.v));

export function step(s: Balancer, g: Gains, dt: number) {
  s.time += dt;
  s.sincePush += dt;
  if (s.fallen) return;
  for (let i = 0; i < 4; i++) {
    const h = dt / 4, a = command(s, g);
    s.rate += ((G * Math.sin(s.tilt) - a * Math.cos(s.tilt)) / LENGTH) * h;
    s.tilt += s.rate * h;
    s.v += a * h;
    s.x += s.v * h;
  }
  s.fallen = Math.abs(s.tilt) > FALL;
  s.up = s.fallen ? 0 : s.up + dt;
  s.still = !s.fallen && Math.abs(s.x) < 0.1 && Math.abs(s.v) < 0.05 && Math.abs(s.tilt) < 0.05 ? s.still + dt : 0;
}
export function push(s: Balancer, way: 1 | -1) {
  if (s.fallen) return;
  s.rate += way * 1.2;
  s.pushes++;
  s.sincePush = 0;
  s.still = 0;
}
export const stoodUp = (s: Balancer) => s.up >= 10;
export const tookPushes = (s: Balancer) => !s.fallen && s.pushes >= 3 && s.sincePush >= 5 && s.up >= 5 + s.sincePush;
export const cameHome = (s: Balancer) => s.pushes >= 1 && s.still >= 3;
