/** The maths of lesson-code/gearing-torque: the example motor, a gearbox and the course arm. */
export const MOTOR = { stall: 0.03, noLoad: 600, rotorJ: 1e-6 };
export const ARM = { J: 0.02, hold: 0.5 * 9.81 * 0.2 };

export function output(ratio: number, eta: number) {
  return { stall: eta * ratio * MOTOR.stall, free: MOTOR.noLoad / ratio };
}

export const reflected = (ratio: number, rotorJ = MOTOR.rotorJ) => ratio ** 2 * rotorJ;

/** Lift from level at full voltage. `seconds` is null if the goal angle is not reached. */
export function lift(ratio: number, eta: number, rotorJ = MOTOR.rotorJ, goal = 1, limit = 3) {
  const dt = 0.0005;
  const { stall, free } = output(ratio, eta);
  const J = ARM.J + reflected(ratio, rotorJ);
  const trace: [number, number][] = [[0, 0]];
  let angle = 0, speed = 0;
  for (let step = 0; step < Math.floor(limit / dt); step++) {
    const torque = stall * (1 - speed / free);
    speed += ((torque - ARM.hold * Math.cos(angle)) / J) * dt;
    angle += speed * dt;
    trace.push([(step + 1) * dt, angle]);
    if (angle >= goal) return { seconds: (step + 1) * dt, trace };
    if (angle < -0.5) break;
  }
  return { seconds: null, trace };
}
