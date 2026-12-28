/** The recordings and fit of lesson-code/system-identification/_data.py. tests/unit/eom.test.ts checks it. */
export const TRUE = [0.02, 0.05, 0.03, 0.981] as const;
const DT = 0.005, STEP = (2 * Math.PI) / 4096;
export type Motion = 'turn' | 'slow' | 'rich' | 'new';

export function motion(name: Motion, t: number): [number, number, number] {
  if (name === 'turn') return [t, 1, 0];
  const waves = { slow: [[1, 1]], rich: [[0.8, 2], [0.4, 7]], new: [[0.6, 3], [0.3, 9]] }[name];
  let q = -Math.PI / 2, v = 0, a = 0;
  for (const [A, k] of waves as [number, number][]) {
    q += A * Math.sin(k * t);
    v += A * k * Math.cos(k * t);
    a -= A * k * k * Math.sin(k * t);
  }
  return [q, v, a];
}
const row = (q: number, v: number, a: number) => [a, v, Math.sign(v), Math.cos(q)];
const dot = (a: readonly number[], b: readonly number[]) => a.reduce((s, x, i) => s + x * b[i]!, 0);

export function record(name: Motion, w = 10, seconds = 8) {
  const n = Math.round(seconds / DT);
  const angle: number[] = [], torque: number[] = [];
  for (let i = -w; i < n + w; i++) {
    const [q, v, a] = motion(name, i * DT);
    torque.push(dot(row(q, v, a), TRUE));
    angle.push(Math.floor(q / STEP + 0.5) * STEP);
  }
  const rows: number[][] = [];
  for (let i = w; i < n + w; i++) {
    const speed = (angle[i + w]! - angle[i - w]!) / (2 * w * DT);
    const accel = (angle[i + w]! - 2 * angle[i]! + angle[i - w]!) / (w * DT) ** 2;
    rows.push(row(angle[i]!, speed, accel));
  }
  return { rows, torque: torque.slice(w, n + w) };
}

/** Least squares through the normal equations, solved by elimination. */
export function fit(name: Motion, w = 10): number[] {
  const { rows, torque } = record(name, w);
  const m = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => rows.reduce((s, r) => s + r[i]! * r[j]!, 0)).concat(rows.reduce((s, r, k) => s + r[i]! * torque[k]!, 0)));
  for (let c = 0; c < 4; c++) {
    let p = c;
    for (let r = c + 1; r < 4; r++) if (Math.abs(m[r]![c]!) > Math.abs(m[p]![c]!)) p = r;
    [m[c], m[p]] = [m[p]!, m[c]!];
    for (let r = 0; r < 4; r++) {
      if (r === c) continue;
      const f = m[r]![c]! / m[c]![c]!;
      for (let k = c; k < 5; k++) m[r]![k]! -= f * m[c]![k]!;
    }
  }
  return m.map((r, i) => r[4]! / r[i]!);
}

/** Root mean square torque error of these numbers on a recording. */
export function miss(params: number[], name: Motion = 'new', w = 10): number {
  const { rows, torque } = record(name, w);
  return Math.sqrt(rows.reduce((s, r, k) => s + (dot(r, params) - torque[k]!) ** 2, 0) / rows.length);
}
