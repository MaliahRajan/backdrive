/** One joint moving 90 degrees. tests/unit/mov.test.ts checks it against lesson-code/trajectories/. */
export const DISTANCE = 90, VMAX = 120, AMAX = 360;
export type Shape = 'constant' | 'cubic' | 'quintic' | 'trapezoid';
export interface Plan { shape: Shape; time: number; accel: number }

/** Fraction done, speed and acceleration of a polynomial, for u from 0 to 1. */
export const cubic = (u: number) => [3 * u ** 2 - 2 * u ** 3, 6 * u - 6 * u ** 2, 6 - 12 * u] as const;
export const quintic = (u: number) =>
  [10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5, 30 * u ** 2 - 60 * u ** 3 + 30 * u ** 4, 60 * u - 180 * u ** 2 + 120 * u ** 3] as const;

/** Cruise speed of a trapezoid that covers the move in `time`; null if the acceleration is too small. */
export function cruise({ time, accel }: Pick<Plan, 'time' | 'accel'>) {
  const under = (accel * time) ** 2 - 4 * accel * DISTANCE;
  return under < -1e-6 ? null : (accel * time - Math.sqrt(Math.max(0, under))) / 2;
}

/** Angle, speed and acceleration at time t. Null when no such profile exists. */
export function at(p: Plan, t: number): [number, number, number] | null {
  const { shape, time: T, accel: a } = p;
  if (shape === 'constant') return [(DISTANCE * t) / T, DISTANCE / T, 0];
  if (shape === 'trapezoid') {
    const v = cruise(p);
    if (v === null) return null;
    const ramp = v / a;
    if (t < ramp) return [(a * t * t) / 2, a * t, a];
    if (t <= T - ramp) return [(v * v) / (2 * a) + v * (t - ramp), v, 0];
    return [DISTANCE - (a * (T - t) ** 2) / 2, a * (T - t), -a];
  }
  const [s, v, acc] = (shape === 'cubic' ? cubic : quintic)(t / T);
  return [DISTANCE * s, (DISTANCE * v) / T, (DISTANCE * acc) / T ** 2];
}

/** Peak speed and acceleration. Constant speed starts with a jump, so its acceleration has no limit. */
export function peaks(p: Plan) {
  const { shape, time: T, accel } = p;
  if (shape === 'constant') return { speed: DISTANCE / T, accel: Infinity };
  if (shape === 'cubic') return { speed: (1.5 * DISTANCE) / T, accel: (6 * DISTANCE) / T ** 2 };
  if (shape === 'quintic') return { speed: (15 * DISTANCE) / (8 * T), accel: ((10 / Math.sqrt(3)) * DISTANCE) / T ** 2 };
  const v = cruise(p);
  return v === null ? null : { speed: v, accel };
}

export function judge(p: Plan) {
  const top = peaks(p);
  return { possible: top !== null, fast: !!top && top.speed > VMAX + 1e-6, harsh: !!top && top.accel > AMAX + 1e-6 };
}
