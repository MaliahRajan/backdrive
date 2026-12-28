/** One block on a light arm that turns flat on a table. tests/unit/dyn.test.ts checks it against lesson-code/. */
export const TORQUE = 0.2;
/** The load the timed program was written for: 0.5 kg at 20 cm. */
export const PLANNED_J = 0.02;

/** Moment of inertia in kg·m² of `mass` kg at `r` cm. */
export const pointInertia = (mass: number, r: number) => mass * (r / 100) ** 2;
/** Seconds to turn `angle` radians from rest under a steady torque. */
export const timeToTurn = (J: number, angle = Math.PI / 2, torque = TORQUE) => Math.sqrt((2 * angle * J) / torque);

/** A quarter turn timed for the planned load: push for `half` seconds, then brake just as long. */
export const HALF = Math.sqrt(((Math.PI / 2) * PLANNED_J) / TORQUE);
/** Degrees the timed program actually turns a load of inertia J. */
export const timedAngle = (J: number) => ((TORQUE / J) * HALF ** 2 * 180) / Math.PI;
