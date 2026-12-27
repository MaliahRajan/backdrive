/** The maths behind the DC motor lesson's lab; the same example motor as lesson-code/dc-motor. */
export const MOTOR = { R: 3, L: 0.001, KT: 0.01, KE: 0.01, SUPPLY: 6, RTH: 20, CTH: 3, COPPER: 0.0039, LIMIT: 80 };

/** Current (A) and speed (rad/s) once the motor has stopped accelerating. No friction. */
export function steady(volts: number, load: number) {
  const amps = load / MOTOR.KT;
  return { amps, speed: (volts - amps * MOTOR.R) / MOTOR.KE };
}

/** Temperature rise (K) after a fixed current has flowed for `seconds`. */
export function warm(amps: number, seconds: number, dt = 0.1) {
  let rise = 0;
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    const heatIn = amps ** 2 * MOTOR.R * (1 + MOTOR.COPPER * rise);
    rise += ((heatIn - rise / MOTOR.RTH) / MOTOR.CTH) * dt;
  }
  return rise;
}

/** The rise the windings level off at, or Infinity if they never stop heating. */
export function settledRise(amps: number) {
  const cold = amps ** 2 * MOTOR.R * MOTOR.RTH;
  const runaway = cold * MOTOR.COPPER;
  return runaway < 1 ? cold / (1 - runaway) : Infinity;
}
