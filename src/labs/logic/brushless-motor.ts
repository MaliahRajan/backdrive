/** Three-phase commutation of an example motor. Matches lesson-code/brushless-motor. */
export type State = 'A+ B-' | 'A+ C-' | 'B+ C-' | 'B+ A-' | 'C+ A-' | 'C+ B-';
/** Direction of the coil field in electrical degrees, for each switch state. */
export const FIELD: Record<State, number> = { 'A+ B-': -30, 'A+ C-': 30, 'B+ C-': 90, 'B+ A-': 150, 'C+ A-': 210, 'C+ B-': 270 };
export const TABLE: Record<string, State> = { '100': 'B+ C-', '110': 'B+ A-', '010': 'C+ A-', '011': 'C+ B-', '001': 'A+ B-', '101': 'A+ C-' };

const rad = (d: number) => (d * Math.PI) / 180;
export const halls = (angle: number) => [0, 120, 240].map((at) => (Math.cos(rad(angle - at)) > 0 ? '1' : '0')).join('');
export const lead = (rotor: number, field: number) => ((((field - rotor + 180) % 360) + 360) % 360) - 180;

/** What the controller does at one rotor angle. `offset` is how wrong its idea of the angle is, in electrical degrees. */
export function drive(mode: 'six' | 'foc', rotor: number, offset = 0) {
  const seen = rotor + offset;
  const code = halls(seen);
  const state = TABLE[code]!;
  const field = mode === 'six' ? FIELD[state] : seen + 90;
  return { code, state, field, torque: Math.sin(rad(lead(rotor, field))) };
}

/** Kt in N·m/A for an ideal motor, from Kv in rpm per volt. */
export const ktFromKv = (kv: number) => 60 / (2 * Math.PI * kv);
