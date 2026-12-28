/** A two-wheeled robot. tests/unit/mov.test.ts checks it against lesson-code/wheeled-robots/. */
export const WIDTH = 0.16, TOP = 0.3;
export type Rule = 'clip' | 'scale';
export interface Move { left: number; right: number; time: number; rule: Rule }
export interface Pose { x: number; y: number; heading: number }
export const START: Pose = { x: 0, y: 0, heading: 0 };

/** What the wheels really do when asked for these speeds. */
export function limit(left: number, right: number, rule: Rule): [number, number] {
  if (rule === 'clip') return [Math.max(-TOP, Math.min(TOP, left)), Math.max(-TOP, Math.min(TOP, right))];
  const k = Math.max(1, Math.abs(left) / TOP, Math.abs(right) / TOP);
  return [left / k, right / k];
}

/** Turning radius in m, positive to the left; Infinity when straight. */
export const radius = (left: number, right: number) => (Math.abs(right - left) < 1e-9 ? Infinity : ((WIDTH / 2) * (right + left)) / (right - left));

export function arc(p: Pose, left: number, right: number, time: number): Pose {
  const v = (right + left) / 2, w = (right - left) / WIDTH;
  if (Math.abs(w) < 1e-9) return { x: p.x + v * time * Math.cos(p.heading), y: p.y + v * time * Math.sin(p.heading), heading: p.heading };
  const heading = p.heading + w * time;
  return { x: p.x + (v / w) * (Math.sin(heading) - Math.sin(p.heading)), y: p.y - (v / w) * (Math.cos(heading) - Math.cos(p.heading)), heading };
}

/** Every pose passed through, 20 to a move. */
export function drive(moves: Move[]) {
  const path: Pose[] = [START];
  for (const m of moves) {
    const from = path.at(-1)!;
    const [l, r] = limit(m.left, m.right, m.rule);
    for (let i = 1; i <= 20; i++) path.push(arc(from, l, r, (m.time * i) / 20));
  }
  return path;
}

/** Did the speed limit change the shape of this move? */
export function bent({ left, right, rule }: Move) {
  const [l, r] = limit(left, right, rule);
  const asked = radius(left, right), got = radius(l, r);
  return asked !== got && !(Math.abs(asked - got) < 0.005);
}
