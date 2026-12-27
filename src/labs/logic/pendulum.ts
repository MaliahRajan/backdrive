/** A point-mass pendulum, to show what a timestep and an integrator do.
 *  MuJoCo solves far more (contacts, constraints, many joints); this is the idea only. */
export type Integrator = 'euler' | 'semi-implicit' | 'rk4';
export interface State { q: number; v: number }
export interface Params { dt: number; damping: number; length: number; mass: number; g: number }
export const defaults: Params = { dt: 0.002, damping: 0, length: 1, mass: 1, g: 9.81 };

export const accel = (q: number, v: number, p: Params) =>
  -(p.g / p.length) * Math.sin(q) - (p.damping / (p.mass * p.length * p.length)) * v;

export function step(s: State, p: Params, kind: Integrator): State {
  const h = p.dt;
  if (kind === 'euler') return { q: s.q + h * s.v, v: s.v + h * accel(s.q, s.v, p) };
  if (kind === 'semi-implicit') {
    const v = s.v + h * accel(s.q, s.v, p);
    return { q: s.q + h * v, v };
  }
  const f = (q: number, v: number) => [v, accel(q, v, p)] as const;
  const [a1, b1] = f(s.q, s.v);
  const [a2, b2] = f(s.q + (h / 2) * a1, s.v + (h / 2) * b1);
  const [a3, b3] = f(s.q + (h / 2) * a2, s.v + (h / 2) * b2);
  const [a4, b4] = f(s.q + h * a3, s.v + h * b3);
  return { q: s.q + (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4), v: s.v + (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4) };
}
export const energy = (s: State, p: Params) =>
  0.5 * p.mass * (p.length * s.v) ** 2 + p.mass * p.g * p.length * (1 - Math.cos(s.q));
export function run(s: State, p: Params, kind: Integrator, seconds: number): State {
  for (let i = 0, n = Math.round(seconds / p.dt); i < n; i++) s = step(s, p, kind);
  return s;
}
