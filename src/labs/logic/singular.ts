/** Joint speeds for a wanted hand velocity. tests/unit/mov.test.ts checks them against lesson-code/singularities/. */
export const L1 = 0.2, L2 = 0.15, SHOULDER = 30, MOTOR_LIMIT = 3;
const rad = (d: number) => (d * Math.PI) / 180;

export interface Move { t2: number; dir: number; speed: number; method: 'exact' | 'damped'; lambda: number }

export function handAt(t2: number, t1 = SHOULDER) {
  const a = rad(t1), b = rad(t1 + t2);
  const elbow = { x: L1 * Math.cos(a), y: L1 * Math.sin(a) };
  return { elbow, hand: { x: elbow.x + L2 * Math.cos(b), y: elbow.y + L2 * Math.sin(b) } };
}

export function jacobian(t2: number, t1 = SHOULDER) {
  const a = rad(t1), b = rad(t1 + t2);
  return [-L1 * Math.sin(a) - L2 * Math.sin(b), -L2 * Math.sin(b), L1 * Math.cos(a) + L2 * Math.cos(b), L2 * Math.cos(b)] as const;
}

export const det = (t2: number) => L1 * L2 * Math.sin(rad(t2));

/** The velocity asked for: `dir` degrees anticlockwise from the line that points from the shoulder through the hand. */
export function wanted({ t2, dir, speed }: Pick<Move, 't2' | 'dir' | 'speed'>) {
  const { hand } = handAt(t2);
  const a = Math.atan2(hand.y, hand.x) + rad(dir);
  return { x: speed * Math.cos(a), y: speed * Math.sin(a) };
}

/** Joint speeds in rad/s and the hand velocity they give. `joints` is null when there is no answer. */
export function solve(m: Move) {
  const [a, b, c, d] = jacobian(m.t2);
  const v = wanted(m);
  let joints: [number, number] | null = null;
  const lambda = m.method === 'damped' ? m.lambda : 0;
  if (lambda === 0) {
    const D = a * d - b * c;
    if (Math.abs(D) > 1e-9) joints = [(d * v.x - b * v.y) / D, (-c * v.x + a * v.y) / D];
  } else {
    // J^T (J J^T + lambda^2 I)^-1 v
    const p = a * a + b * b + lambda * lambda, q = a * c + b * d, s = c * c + d * d + lambda * lambda;
    const D = p * s - q * q;
    const wx = (s * v.x - q * v.y) / D, wy = (-q * v.x + p * v.y) / D;
    joints = [a * wx + c * wy, b * wx + d * wy];
  }
  const got = joints ? { x: a * joints[0] + b * joints[1], y: c * joints[0] + d * joints[1] } : { x: 0, y: 0 };
  const top = joints ? Math.max(Math.abs(joints[0]), Math.abs(joints[1])) : Infinity;
  return { want: v, joints, got, top, miss: Math.hypot(got.x - v.x, got.y - v.y), over: top > MOTOR_LIMIT + 1e-9 };
}
