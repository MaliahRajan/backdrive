/** A fingertip on a virtual spring meeting a table. Same steps as lesson-code/force-impedance/02_touch.py. */
export const MASS = 1, TABLE_K = 20000, TABLE_D = 20, LIMIT = 30, DT = 0.0001;

export interface Touch { stiffness: number; ratio: number; depth: number; rise: number; delay: number; speed: number }

/** depth and rise in mm, delay in ms, speed in cm/s. */
export function touch({ stiffness, ratio, depth, rise, delay, speed }: Touch) {
  const damping = 2 * ratio * Math.sqrt(stiffness * MASS);
  const waiting: number[] = new Array(delay * 10).fill(0);
  const v0 = speed / 100;
  let x = 0.03, v = 0;
  const forces: number[] = [];
  const heights: number[] = []; // fingertip above the expected table top, in m
  for (let step = 0; step < 20000; step++) {
    const target = Math.max(0.03 - v0 * step * DT, -depth / 1000);
    const wanted = stiffness * (target - x) - damping * v;
    waiting.push(Math.max(-LIMIT, Math.min(LIMIT, wanted)));
    const motor = waiting.shift()!;
    const into = rise / 1000 - x;
    const table = into > 0 ? Math.max(0, TABLE_K * into - TABLE_D * v) : 0;
    v += ((motor + table) / MASS) * DT;
    x += v * DT;
    forces.push(table);
    heights.push(x);
  }
  const last = forces.slice(-3000);
  const max = (a: number[]) => a.reduce((m, f) => Math.max(m, f), -Infinity);
  const swing = max(last) - -max(last.map((f) => -f));
  return { forces, heights, peak: max(forces), final: last.reduce((s, f) => s + f, 0) / last.length, swing, shaking: swing > 1 };
}
