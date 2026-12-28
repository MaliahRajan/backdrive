/** Gripper lab maths. tests/unit/grip.test.ts checks it against lesson-code/grippers/. */
export const G = 9.81;
export const OPENING = 80; // mm
export const CUP_AREA = Math.PI * 0.01 ** 2; // 20 mm cup, m²

/** mass kg, width mm, share of the suction that survives leaks, squeeze per jaw that damages it (N). Invented. */
export const OBJECTS = {
  box: { name: 'Cardboard box', mass: 0.2, width: 40, seal: 1, limit: 20 },
  egg: { name: 'Egg', mass: 0.06, width: 45, seal: 0.5, limit: 5 },
  plate: { name: 'Metal plate', mass: 0.6, width: 150, seal: 1, limit: 40 },
  bag: { name: 'Cloth bag', mass: 0.3, width: 70, seal: 0.05, limit: 30 },
} as const;
export type ObjectId = keyof typeof OBJECTS;
export type Tool = 'jaws' | 'soft' | 'suction';
export type Result = 'held' | 'no seal' | 'came off' | 'too wide' | 'damaged' | 'slipped';

export interface Lift { object: ObjectId; tool: Tool; force: number; kpa: number; accel: number }

/** Least squeeze per jaw for two pads to hold `mass` by friction. */
export const leastSqueeze = (mass: number, mu: number, accel: number) => (mass * (G + accel)) / (2 * mu);
/** Force in newtons from a pressure difference in kPa over an area in m². */
export const suctionForce = (kpa: number, area = CUP_AREA) => kpa * 1000 * area;

export function lift({ object, tool, force, kpa, accel }: Lift): Result {
  const o = OBJECTS[object];
  const need = o.mass * (G + accel);
  if (tool === 'suction') return suctionForce(kpa) * o.seal >= need - 1e-9 ? 'held' : o.seal < 0.3 ? 'no seal' : 'came off';
  const [mu, gentle] = tool === 'jaws' ? [0.5, 1] : [0.8, 3];
  if (o.width > OPENING) return 'too wide';
  if (force > o.limit * gentle + 1e-9) return 'damaged';
  return 2 * mu * force >= need - 1e-9 ? 'held' : 'slipped';
}
