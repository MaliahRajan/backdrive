/** A leg pushing a foot against the floor. tests/unit/dyn.test.ts checks it against lesson-code/. */
export const FLOORS = { ice: 0.1, wood: 0.5, rubber: 0.9, unknown: 0.7 } as const;
export type Floor = keyof typeof FLOORS;

/** `force` newtons pushed into the floor, `angle` degrees from straight down. The foot's own weight is left out. */
export function contact(force: number, angle: number, floor: Floor) {
  const rad = (angle * Math.PI) / 180;
  const normal = force * Math.cos(rad), side = force * Math.sin(rad);
  const limit = FLOORS[floor] * normal;
  return { normal, side, limit, slips: Math.abs(side) > limit + 1e-9 };
}
