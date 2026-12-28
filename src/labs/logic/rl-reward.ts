/** A robot on a line: score a few behaviours and let the "optimiser" take the best.
 *  Mirrors lesson-code/walking/01_optimise.py. No learning happens here. */
export const GOAL = 2, WALL = 3, DT = 0.25, STEPS = 40;
export interface Design { progress: 'closer' | 'forward'; weight: number; atGoal: number; effort: number; living: number; fall: number }
export const NAMES = ['stand still', 'walk slowly', 'walk', 'walk fast', 'shuffle', 'drive to the wall', 'sprint', 'throw itself over'] as const;
export type Name = (typeof NAMES)[number];
const SPEEDS: Partial<Record<Name, number>> = { 'stand still': 0, 'walk slowly': 0.25, walk: 0.5, 'walk fast': 1 };
const TIPS: Partial<Record<Name, number>> = { sprint: 3, 'throw itself over': 1 };

function speed(name: Name, t: number, x: number) {
  const v = SPEEDS[name];
  if (v !== undefined) return x < GOAL - 1e-9 ? v : 0;
  if (name === 'shuffle') return t % 4 < 2 ? 1 : -1;
  return name === 'drive to the wall' ? 1 : 2;
}

export function episode(name: Name, d: Design) {
  let x = 0, total = 0;
  const path = [0];
  for (let t = 0; t < STEPS; t++) {
    const v = speed(name, t, x);
    const next = Math.min(WALL, x + v * DT);
    const gain = d.progress === 'closer' ? Math.abs(GOAL - x) - Math.abs(GOAL - next) : Math.max(0, next - x);
    total += d.weight * gain - d.effort * v * v;
    x = next;
    path.push(x);
    if (TIPS[name] === t + 1) return { total: total - d.fall, path, fell: true };
    total += d.living;
    if (v === 0 && Math.abs(x - GOAL) < 0.05) total += d.atGoal;
  }
  return { total, path, fell: false };
}

/** Every behaviour with its return, and the winners (more than one is a tie). */
export function optimise(d: Design) {
  const rows = NAMES.map((name) => ({ name, ...episode(name, d) }));
  const top = Math.max(...rows.map((r) => r.total));
  return { rows, winners: rows.filter((r) => r.total > top - 1e-9).map((r) => r.name) };
}
