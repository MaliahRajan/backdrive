/** Maths behind the rates and sums labs. tests/unit/rates-sums.test.ts checks it against lesson-code/rates-sums/. */
export const DURATION = 4;
export const position = (t: number) => 5 * t * t;
export const speed = (t: number) => 10 * t;

/** Average speed from t to t + h, with exact readings or readings rounded to whole cm. */
export function slope({ t, h, whole }: { t: number; h: number; whole: boolean }) {
  const read = (at: number) => (whole ? Math.floor(position(at) + 0.5) : position(at));
  return (read(t + h) - read(t)) / h;
}

export interface Sum { dt: number; rule: 'start' | 'end'; bias: number }
/** Distance over 4 s as a sum of speed × dt, from a speed sensor that reads `bias` cm/s high. */
export function total({ dt, rule, bias }: Sum) {
  const steps = Math.round(DURATION / dt);
  let sum = 0;
  for (let i = 0; i < steps; i++) sum += (speed((rule === 'start' ? i : i + 1) * dt) + bias) * dt;
  return sum;
}
