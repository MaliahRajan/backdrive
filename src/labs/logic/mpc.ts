/** Model predictive control of the joint from the control lessons. Matches lesson-code/mpc. */
export const J = 0.02, FRICTION = 0.05, T = 0.02;
const Q = [10, 0.01], R = 0.1;

const decay = Math.exp((-FRICTION / J) * T);
const s = ((1 - decay) * J) / FRICTION;
export const A = [[1, s], [0, decay]] as const;
export const B = [(T - s) / FRICTION, (1 - decay) / FRICTION] as const;

type M = number[][];
/** A plain loop: the solver calls this millions of times. */
function dot(a: number[], b: number[]) {
  let total = 0;
  for (let i = 0; i < a.length; i++) total += a[i]! * b[i]!;
  return total;
}
const apply = (m: M, v: number[]) => m.map((row) => dot(row, v));
const transpose = (m: M) => m[0]!.map((_, j) => m.map((row) => row[j]!));
const times = (a: M, b: M) => { const bt = transpose(b); return a.map((row) => bt.map((col) => dot(row, col))); };

/** Gauss-Jordan inverse of a symmetric positive definite matrix, which needs no pivoting. */
function invert(m: M): M {
  const n = m.length;
  const a = m.map((row, i) => [...row, ...row.map((_, j) => Number(i === j))]);
  for (let c = 0; c < n; c++) {
    const p = a[c]![c]!;
    a[c] = a[c]!.map((v) => v / p);
    for (let r = 0; r < n; r++) if (r !== c) { const f = a[r]![c]!; a[r] = a[r]!.map((v, j) => v - f * a[c]![j]!); }
  }
  return a.map((row) => row.slice(n));
}

/** LQR's cost-to-go matrix and gain, by repeating the Riccati step until it stops changing. */
function riccati() {
  let P: M = [[Q[0]!, 0], [0, Q[1]!]], K = [0, 0];
  const Am: M = [[...A[0]], [...A[1]]];
  for (let i = 0; i < 5000; i++) {
    const PA = times(P, Am), PB = apply(P, [...B]);
    const denom = R + dot([...B], PB);
    const BPA = apply(transpose(PA), [...B]);
    K = BPA.map((v) => v / denom);
    const APA = times(transpose(Am), PA);
    P = APA.map((row, r) => row.map((v, c) => v - BPA[r]! * K[c]! + (r === c ? Q[r]! : 0)));
  }
  return { P, K };
}
export const { P, K } = riccati();

export interface Limits { N?: number; torque?: number; speed?: number; terminal?: boolean }

export function planner({ N = 25, torque = 0.2, speed, terminal = true }: Limits = {}) {
  const rho = 3;
  const powers: M[] = [[[1, 0], [0, 1]]];
  for (let i = 0; i < N; i++) powers.push(times([[...A[0]], [...A[1]]], powers[i]!));
  const Sx: M = powers.slice(1).flat();
  const Su: M = Array.from({ length: 2 * N }, () => Array<number>(N).fill(0));
  for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) {
    const col = apply(powers[i - j]!, [...B]);
    Su[2 * i]![j] = col[0]!;
    Su[2 * i + 1]![j] = col[1]!;
  }
  const W: M = Array.from({ length: 2 * N }, (_, r) => Array.from({ length: 2 * N }, (_, c) => (r === c ? Q[r % 2]! : 0)));
  if (terminal) for (const r of [0, 1]) for (const c of [0, 1]) W[2 * N - 2 + r]![2 * N - 2 + c] = P[r]![c]!;
  const SuTW = times(transpose(Su), W);
  const H = times(SuTW, Su).map((row, i) => row.map((v, j) => v + (i === j ? R : 0)));
  const F = times(SuTW, Sx);
  const speedRows = Su.filter((_, i) => i % 2 === 1), speedFree = Sx.filter((_, i) => i % 2 === 1);
  const identity: M = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => Number(i === j)));
  const C = speed === undefined ? identity : [...identity, ...speedRows];
  const Ct = transpose(C);
  const CtC = times(Ct, C);
  const inverse = invert(H.map((row, i) => row.map((v, j) => v + rho * CtC[i]![j]!)));

  // Each solve starts from the last answer, which needs far fewer iterations than starting from nothing.
  let warm: { z: number[]; y: number[] } | undefined;

  /** ADMM, as in 02_plan.py. */
  return function solve(x: number[], tol = 1e-6) {
    const f = apply(F, x);
    const lo = Array<number>(N).fill(-torque), hi = Array<number>(N).fill(torque);
    if (speed !== undefined) for (const free of apply(speedFree, x)) { lo.push(-speed - free); hi.push(speed - free); }
    const clip = (v: number, i: number) => Math.max(lo[i]!, Math.min(hi[i]!, v));
    let z = lo.map((_, i) => clip(warm?.z[i] ?? 0, i)), y = warm?.y ?? lo.map(() => 0), u: number[] = [];
    for (let k = 1; k <= 20000; k++) {
      u = apply(inverse, apply(Ct, z.map((v, i) => rho * v - y[i]!)).map((v, i) => v - f[i]!));
      const Cu = apply(C, u), old = z;
      z = Cu.map((v, i) => clip(v + y[i]! / rho, i));
      y = y.map((v, i) => v + rho * (Cu[i]! - z[i]!));
      if (Cu.every((v, i) => Math.abs(v - z[i]!) < tol)
        && apply(Ct, z.map((v, i) => rho * (v - old[i]!))).every((v) => Math.abs(v) < tol)) { warm = { z, y }; return { u, iterations: k }; }
    }
    return { u, iterations: 20000 };
  };
}

export interface Row { t: number; angle: number; speed: number; torque: number }

/** Closed loop from rest. Leave out `plan` for LQR with its output clipped. */
export function run({ plan, torque = 0.2, target = 1, seconds = 2 }: { plan?: ReturnType<typeof planner>; torque?: number; target?: number; seconds?: number } = {}): Row[] {
  let e = -target, w = 0;
  return Array.from({ length: Math.round(seconds / T) }, (_, k) => {
    const want = plan ? plan([e, w]).u[0]! : -(K[0]! * e + K[1]! * w);
    const u = Math.max(-torque, Math.min(torque, want));
    [e, w] = [e + A[0][1] * w + B[0] * u, A[1][1] * w + B[1] * u];
    return { t: (k + 1) * T, angle: e + target, speed: w, torque: u };
  });
}

export function measures(rows: Row[], target = 1) {
  const last = rows.findLastIndex((r) => Math.abs(r.angle - target) >= 0.02);
  return {
    overshoot: (Math.max(0, Math.max(...rows.map((r) => r.angle)) - target) / target) * 100,
    topSpeed: Math.max(...rows.map((r) => Math.abs(r.speed))),
    /** Undefined when it is still outside the band at the end. */
    settle: last === rows.length - 1 ? undefined : rows[last + 1]!.t,
  };
}
