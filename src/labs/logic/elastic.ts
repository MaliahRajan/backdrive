/** An arm hitting a wall, with and without a series spring. tests/unit/actuators.test.ts checks it against lesson-code/other-actuators/03_sea.py. */
const RADIUS = 0.2, LINK = 0.02 / RADIUS ** 2, MOTOR = (2e-6 * 200 ** 2) / RADIUS ** 2, WALL = 20000, SOAK = 60;

/** Largest force on the wall in N. `spring` is in N·m/rad; null means rigid. */
export function peakForce(spring: number | null, speed: number, dt = 2e-5, time = 0.25) {
  const k = spring === null ? 0 : spring / RADIUS ** 2;
  const arm = spring === null ? LINK + MOTOR : LINK;
  let armX = 0, motorX = 0, armV = speed, motorV = speed, peak = 0;
  for (let i = 0, n = Math.round(time / dt); i < n; i++) {
    const inSpring = k * (motorX - armX);
    const onWall = armX > 0 ? Math.max(0, WALL * armX + SOAK * armV) : 0;
    motorV -= (inSpring / MOTOR) * dt;
    armV += ((inSpring - onWall) / arm) * dt;
    motorX += motorV * dt;
    armX += armV * dt;
    peak = Math.max(peak, onWall);
  }
  return peak;
}

/** How fast the arm bounces on the spring with the motor held, Hz. */
export const bounce = (spring: number) => Math.sqrt(spring / 0.02) / (2 * Math.PI);
/** Smallest torque change seen with 4096 encoder counts a turn, N·m. */
export const torqueStep = (spring: number) => (spring * 2 * Math.PI) / 4096;
