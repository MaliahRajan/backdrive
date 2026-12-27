/** The arm balanced upright, state [angle from upright, speed]. Matches lesson-code/state-space. */
export const UPRIGHT = { inertia: 0.02, friction: 0.05, hold: 0.5 * 9.81 * 0.2 };

export interface Eigen { re: number; im: number }

/** Eigenvalues of A − BK for K = [k1, k2]: the roots of s² + p·s + q. */
export function eigenvalues(k1: number, k2: number): [Eigen, Eigen] {
  const p = (UPRIGHT.friction + k2) / UPRIGHT.inertia;
  const q = (k1 - UPRIGHT.hold) / UPRIGHT.inertia;
  const d = p * p - 4 * q;
  if (d >= 0) return [{ re: (-p - Math.sqrt(d)) / 2, im: 0 }, { re: (-p + Math.sqrt(d)) / 2, im: 0 }];
  return [{ re: -p / 2, im: -Math.sqrt(-d) / 2 }, { re: -p / 2, im: Math.sqrt(-d) / 2 }];
}

export const isStable = (values: Eigen[]) => values.every((v) => v.re < -1e-9);

/** u = −Kx with true (sine) gravity and a torque limit. `fell` means it passed 90 degrees. */
export function balance(k1: number, k2: number, startDeg: number, limit = Infinity, seconds = 2) {
  const dt = 0.0001;
  const trace: { t: number; angle: number }[] = [];
  let angle = (startDeg * Math.PI) / 180, speed = 0, peak = 0, fell = false;
  for (let step = 0; step < Math.round(seconds / dt); step++) {
    const u = Math.max(-limit, Math.min(limit, -(k1 * angle + k2 * speed)));
    peak = Math.max(peak, Math.abs(u));
    speed += ((UPRIGHT.hold * Math.sin(angle) - UPRIGHT.friction * speed + u) / UPRIGHT.inertia) * dt;
    angle += speed * dt;
    trace.push({ t: (step + 1) * dt, angle: (angle * 180) / Math.PI });
    if (Math.abs(angle) > Math.PI / 2) { fell = true; break; }
  }
  return { trace, peak, fell };
}
