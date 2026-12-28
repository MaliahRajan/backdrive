/** The corridor grid filter. tests/unit/flt-bayes.test.ts checks it against lesson-code/bayes/. */
export const DOORS = [1, 1, 0, 0, 1, 0, 0, 0, 0, 0];
export const START = 2; // where the lab's robot begins (0 means place 1)

/** Multiply each belief by how well the place explains the reading, then rescale. Null if every place is ruled out. */
export function look(belief: number[], saysDoor: boolean, hit = 0.9, alarm = 0.2): number[] | null {
  const weighted = belief.map((b, i) => {
    const p = DOORS[i] ? hit : alarm;
    return b * (saysDoor ? p : 1 - p);
  });
  const total = weighted.reduce((a, b) => a + b, 0);
  return total > 0 ? weighted.map((w) => w / total) : null;
}

export function move(belief: number[]) {
  const n = belief.length;
  return belief.map((_, i) => 0.8 * belief[(i + n - 1) % n]! + 0.1 * belief[i]! + 0.1 * belief[(i + n - 2) % n]!);
}

export type Model = 'allows' | 'certain';
/** One letter for each press: L look, F look with a faulty reading, M move one place. */
export function replay(model: Model, steps: string) {
  let belief: number[] = Array<number>(DOORS.length).fill(0.1);
  let place = START, dead = false, reading: boolean | null = null;
  for (const s of steps) {
    if (s === 'M') {
      place = (place + 1) % DOORS.length;
      belief = move(belief);
      reading = null;
    } else {
      reading = (DOORS[place] === 1) !== (s === 'F');
      const next = model === 'certain' ? look(belief, reading, 1, 0) : look(belief, reading);
      if (next) belief = next;
      else dead = true;
    }
    if (dead) break;
  }
  return { belief, place, dead, reading };
}
