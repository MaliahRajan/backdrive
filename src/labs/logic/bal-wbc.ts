/** Four links seen from the side, ankle at (0, 0), metres and radians. tests/unit/bal.test.ts checks it against lesson-code/whole-body-control. */
const LENGTHS = [0.15, 0.15, 0.2, 0.2];
const MASSES = [1, 1, 3, 0.5];
export const FOOT = 0.07;
export const START = [80, 20, -15, -145].map((d) => (d * Math.PI) / 180);
export type Method = 'hand' | 'weighted' | 'priority';

export function joints(q: number[]): [number, number][] {
  const pts: [number, number][] = [[0, 0]];
  let a = 0, x = 0, z = 0;
  q.forEach((qi, i) => { a += qi; x += LENGTHS[i]! * Math.cos(a); z += LENGTHS[i]! * Math.sin(a); pts.push([x, z]); });
  return pts;
}
export const hand = (q: number[]) => joints(q)[4]!;
export function comX(q: number[]) {
  const p = joints(q);
  return MASSES.reduce((s, m, i) => s + (m * (p[i]![0] + p[i + 1]![0])) / 2, 0) / MASSES.reduce((s, m) => s + m, 0);
}

type M = number[][];
const jac = (f: (q: number[]) => number[], q: number[]): M => {
  const cols = q.map((_, j) => { const h = 1e-6, a = f(q.map((v, i) => (i === j ? v + h : v))), b = f(q.map((v, i) => (i === j ? v - h : v))); return a.map((v, k) => (v - b[k]!) / (2 * h)); });
  return cols[0]!.map((_, k) => cols.map((c) => c[k]!));
};
const T = (A: M): M => A[0]!.map((_, j) => A.map((r) => r[j]!));
const mul = (A: M, B: M): M => A.map((r) => B[0]!.map((_, j) => r.reduce((s, v, k) => s + v * B[k]![j]!, 0)));
const times = (A: M, v: number[]) => A.map((r) => r.reduce((s, a, k) => s + a * v[k]!, 0));
function inverse(A: M): M {
  const n = A.length, m = A.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r]![c]!) > Math.abs(m[p]![c]!)) p = r;
    [m[c], m[p]] = [m[p]!, m[c]!];
    const d = m[c]![c]!;
    m[c] = m[c]!.map((v) => v / d);
    for (let r = 0; r < n; r++) if (r !== c) { const k = m[r]![c]!; m[r] = m[r]!.map((v, j) => v - k * m[c]![j]!); }
  }
  return m.map((r) => r.slice(n));
}
/** Damped least squares: Jt (J Jt + lambda^2 I)^-1. */
const pinv = (J: M, damping = 0): M => mul(T(J), inverse(mul(J, T(J)).map((r, i) => r.map((v, j) => v + (i === j ? damping ** 2 : 0)))));

const LAMBDA = 0.02;
export function solve(target: [number, number], method: Method, weight = 1, steps = 200) {
  let q = [...START];
  for (let n = 0; n < steps; n++) {
    const Jc = jac((a) => [comX(a)], q), Jh = jac(hand, q);
    const ec = [-comX(q)], h = hand(q), eh = [target[0] - h[0], target[1] - h[1]];
    let dq: number[];
    if (method === 'hand') dq = times(pinv(Jh, LAMBDA), eh);
    else if (method === 'weighted') dq = times(pinv([Jc[0]!.map((v) => weight * v), ...Jh], LAMBDA), [weight * ec[0]!, ...eh]);
    else {
      const Pc = pinv(Jc);
      dq = times(Pc, ec);
      const PJ = mul(Pc, Jc), N = PJ.map((r, i) => r.map((v, j) => (i === j ? 1 : 0) - v));
      const used = times(Jh, dq);
      const extra = times(pinv(mul(Jh, N), LAMBDA), [eh[0]! - used[0]!, eh[1]! - used[1]!]);
      dq = dq.map((v, i) => v + extra[i]!);
    }
    const scale = Math.min(1, 0.05 / Math.max(...dq.map(Math.abs), 1e-12));
    q = q.map((v, i) => v + dq[i]! * scale);
  }
  return q;
}
/** What the lesson reports about a pose: how far the hand misses and where the balance point is, in cm. */
export function report(target: [number, number], method: Method, weight = 1) {
  const q = solve(target, method, weight);
  const h = hand(q);
  return { q, miss: 100 * Math.hypot(h[0] - target[0], h[1] - target[1]), com: 100 * comX(q) };
}
