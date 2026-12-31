/** The Lab's pick-and-place arm, in the units of the Workbench arm model. tests/unit/lab-sims.test.ts. */
export const SHOULDER = 1.05, UPPER = 1.8, FORE = 2.05, HAND = 1.4, SIZE = 0.5, TABLE = -0.16;
export const PAD = { x: 2.2, z: 1.8 };
const deg = (r: number) => (r * 180) / Math.PI;

/** Joint angles that put the gripper, pointing down, at (x, z), `h` above the base. Null if out of reach. */
export function solve(x: number, z: number, h: number) {
  const r = Math.hypot(x, z), dy = h + HAND - SHOULDER;
  const c = (r * r + dy * dy - UPPER ** 2 - FORE ** 2) / (2 * UPPER * FORE);
  if (Math.abs(c) > 1) return null;
  const rel = -Math.acos(c);
  const a = Math.atan2(dy, r) - Math.atan2(FORE * Math.sin(rel), UPPER + FORE * Math.cos(rel));
  const j = { j1: deg(Math.atan2(-z, x)), j2: deg(a) - 90, j3: deg(a + rel) - (deg(a) - 90), j5: -90 - deg(a + rel) };
  return Math.abs(j.j1) <= 170 && Math.abs(j.j2) <= 70 && j.j3 >= -120 && j.j3 <= 90 && Math.abs(j.j5) <= 110 ? j : null;
}

export interface Block { id: 'red' | 'blue' | 'yellow'; x: number; y: number; z: number }
export interface Table { blocks: Block[]; hand: { x: number; z: number; h: number }; closed: boolean; held: Block | null }
/** `y` is the height of a block's underside above the table. */
export const table = (): Table => ({
  blocks: [{ id: 'red', x: 3, y: 0, z: -0.4 }, { id: 'blue', x: 2.1, y: 0, z: -1.9 }, { id: 'yellow', x: 2.8, y: 0, z: 0.8 }],
  hand: { x: 2.5, z: 0, h: 1.4 }, closed: false, held: null,
});
/** The gripper's height above the table. */
const over = (t: Table) => t.hand.h - TABLE;

/** Move the hand, if the arm can reach there. A held block goes with it. */
export function move(t: Table, x: number, z: number, h: number) {
  if (!solve(x, z, h)) return false;
  t.hand = { x, z, h };
  if (t.held) Object.assign(t.held, { x, z, y: Math.max(0, over(t) - SIZE / 2) });
  return true;
}
const under = (t: Table, b: Block) => t.blocks.filter((o) => o !== b && Math.abs(o.x - b.x) < 0.3 && Math.abs(o.z - b.z) < 0.3);

/** Closing takes the top block between the jaws; opening lets it fall onto whatever is below. */
export function grip(t: Table, closed: boolean) {
  t.closed = closed;
  if (closed) {
    t.held = t.blocks.find((b) => Math.hypot(b.x - t.hand.x, b.z - t.hand.z) < 0.3 && Math.abs(b.y + SIZE / 2 - over(t)) < 0.3 && !under(t, b).some((o) => o.y > b.y)) ?? null;
    if (t.held) move(t, t.hand.x, t.hand.z, t.hand.h);
  } else if (t.held) {
    const b = t.held;
    t.held = null;
    b.y = Math.max(0, ...under(t, b).filter((o) => o.y <= b.y + 0.1).map((o) => o.y + SIZE));
  }
}
export const lifted = (t: Table) => !!t.held && t.held.y > 1;
export const onPad = (t: Table) => t.blocks.some((b) => b.id === 'red' && b !== t.held && b.y < 0.05 && Math.hypot(b.x - PAD.x, b.z - PAD.z) < 0.35);
export const tower = (t: Table) => !t.held && t.blocks.some((b) => Math.abs(b.y - 2 * SIZE) < 0.05);
