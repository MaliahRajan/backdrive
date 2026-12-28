/** The run of lesson-code/stability/_sim.py: PD plus gravity torque, watched through V. */
const J = 0.02, B = 0.05, MGL = 0.981, H = 0.0005, TARGET = Math.PI / 2;

/** period in ms, share of the gravity torque in per cent. */
export interface Gains { kp: number; kd: number; period: number; share: number }
export interface Sample { t: number; phi: number; w: number; V: number }

export function run({ kp, kd, period, share }: Gains, seconds = 4): Sample[] {
  let phi = 0, w = 0, u = 0;
  const hold = Math.round(period / 1000 / H), keep = Math.round(0.01 / H);
  const out: Sample[] = [];
  for (let i = 0; i <= Math.round(seconds / H); i++) {
    if (i % hold === 0) u = (share / 100) * MGL * Math.sin(phi) - kp * (phi - TARGET) - kd * w;
    if (i % keep === 0) out.push({ t: i * H, phi, w, V: 0.5 * J * w ** 2 + 0.5 * kp * (phi - TARGET) ** 2 });
    w += ((u - B * w - MGL * Math.sin(phi)) / J) * H;
    phi += w * H;
    if (Math.abs(w) > 100) break;
  }
  return out;
}

/** Count of 10 ms steps in which V grew, the final miss in degrees (null if it ran away) and the final speed. */
export function score(rows: Sample[]) {
  const rises = rows.slice(1).filter((r, i) => r.V - rows[i]!.V > 0.001 * rows[0]!.V).length;
  const last = rows.at(-1)!;
  const miss = Math.abs(last.w) > 50 ? null : ((last.phi - TARGET) * 180) / Math.PI;
  return { rises, miss, speed: last.w };
}
