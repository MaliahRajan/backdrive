// The camera-to-arm join from lesson-code/system-integration/01_joins.py.
export const TRUE = 0.3, CAMERA_AHEAD = 0.1, CREEP = 0.1, OLD = 1.0, TOLERANCE = 0.02;
export interface Joins { units: boolean; frame: boolean; fresh: boolean; still: boolean }

const camera = (age: number, creep: number) => Math.round((TRUE - CAMERA_AHEAD + creep * age) * 1000);

export function reach({ units, frame, fresh, still }: Joins) {
  let value = camera(fresh ? 0 : OLD, still ? 0 : CREEP);
  if (units) value /= 1000;
  if (frame) value += CAMERA_AHEAD;
  return { target: value, ok: Math.abs(value - TRUE) <= TOLERANCE + 1e-9 };
}
