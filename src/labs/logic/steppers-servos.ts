/** The same stepper and servo models as lesson-code/steppers-servos. */
export const TEETH = 50;
export const HOLD = 1.5;
const INERTIA = 0.02, FRICTION = 0.1, DT = 0.0002, TRAVEL = 2 * Math.PI;

export const jumpLimit = () => 2 * Math.sqrt(HOLD / (INERTIA * TEETH));

export function command(t: number, speed: number, accel?: number) {
  if (accel === undefined) return Math.min(speed * t, TRAVEL);
  const ramp = speed / accel, total = TRAVEL / speed + ramp;
  if (t < ramp) return 0.5 * accel * t * t;
  if (t < total - ramp) return speed * (t - ramp / 2);
  if (t < total) return TRAVEL - 0.5 * accel * (total - t) ** 2;
  return TRAVEL;
}

/** Valid while speed² ≤ accel × one turn, so that there is time to reach the speed. */
export function simulate(speed: number, accel?: number, seconds = 6) {
  let angle = 0, rate = 0;
  const trace: { t: number; want: number; angle: number }[] = [];
  for (let step = 0; step < Math.floor(seconds / DT); step++) {
    const t = (step + 1) * DT;
    const want = command(t, speed, accel);
    const torque = HOLD * Math.sin(TEETH * (want - angle));
    rate += ((torque - FRICTION * rate) / INERTIA) * DT;
    angle += rate * DT;
    trace.push({ t, want, angle });
  }
  return trace;
}

export function lostSteps(trace: { want: number; angle: number }[]) {
  const { want, angle } = trace.at(-1)!;
  return 4 * Math.round((want - angle) / ((2 * Math.PI) / TEETH));
}

/** Example servo: 1000 µs is 0 degrees, 2000 µs is 180 degrees. */
export const pulseFor = (angle: number, low = 1000, high = 2000) => low + ((high - low) * Math.max(0, Math.min(180, angle))) / 180;
export const angleFor = (us: number, low = 1000, high = 2000) => (180 * (us - low)) / (high - low);
