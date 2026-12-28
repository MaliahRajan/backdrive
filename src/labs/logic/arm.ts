/** The two-link running arm and the small vector sums behind its labs, in centimetres and degrees.
 *  tests/unit/arm.test.ts checks them against lesson-code/. */
export const L1 = 20;
export const L2 = 15;
export interface P { x: number; y: number }
const rad = (deg: number) => (deg * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
export const add = (a: P, b: P): P => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: P, b: P): P => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (k: number, a: P): P => ({ x: k * a.x, y: k * a.y });
export const length = (a: P) => Math.hypot(a.x, a.y);

/** The hand starts here and the cup stays there. */
export const HAND: P = { x: 17, y: 25 };
export const CUP: P = { x: 9, y: 31 };
export interface Step { dx: number; dy: number; k: number }
export const stepHand = ({ dx, dy, k }: Step) => add(HAND, scale(k, { x: dx, y: dy }));

/** Turn point p about the origin. `wrong` swaps the signs of the two sines, which gives the transpose. */
export function rotate(angle: number, p: P, wrong = false): P {
  const c = Math.cos(rad(angle)), s = (wrong ? -1 : 1) * Math.sin(rad(angle));
  return { x: c * p.x - s * p.y, y: s * p.x + c * p.y };
}

/** Forward kinematics: where the elbow and the hand are. t2 is measured from link 1. */
export function forward(t1: number, t2: number) {
  const elbow = rotate(t1, { x: L1, y: 0 });
  return { elbow, hand: add(elbow, rotate(t1 + t2, { x: L2, y: 0 })) };
}

const cosine = (t: P) => (t.x ** 2 + t.y ** 2 - L1 ** 2 - L2 ** 2) / (2 * L1 * L2);
/** Inverse kinematics. `bend` is the sign of t2. Returns null when the target is out of reach. */
export function inverse(target: P, bend: 1 | -1) {
  return Math.abs(cosine(target)) > 1 + 1e-9 ? null : clamped(target, bend);
}
/** The same sum with the cosine forced into range: it always answers, even when it should not. */
export function clamped(target: P, bend: 1 | -1) {
  const c = Math.min(1, Math.max(-1, cosine(target)));
  const s = bend * Math.sqrt(1 - c * c);
  const t1 = Math.atan2(target.y, target.x) - Math.atan2(L2 * s, L1 + L2 * c);
  return { t1: deg(Math.atan2(Math.sin(t1), Math.cos(t1))), t2: deg(Math.atan2(s, c)) };
}
