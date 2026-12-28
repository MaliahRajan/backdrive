/** A reach with a pause, and a policy that predicts the next k moves. Mirrors lesson-code/action-chunking/_chunk.py. */
export const DEMO_MOVES: number[] = [...Array(5).fill(1), ...Array(6).fill(0), ...Array(5).fill(1)];
export const DEMO_D: number[] = DEMO_MOVES.map((_, t) => 10 - DEMO_MOVES.slice(0, t).reduce((a, b) => a + b, 0));

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** The k moves predicted at distance d (cm from the box). */
export function chunk(d: number, k: number): number[] {
  // Python rounds halves to even; the values met here are never exactly halfway between whole numbers.
  const key = Math.min(10, Math.max(0, Math.round(d)));
  const rows = DEMO_D.flatMap((seen, t) => (seen === key ? [t] : []));
  return Array.from({ length: k }, (_, i) => (rows.length ? median(rows.map((t) => DEMO_MOVES[t + i] ?? 0)) : 0));
}

export interface Run { k: number; ensemble: boolean; boxMoves: boolean }
export function run({ k, ensemble, boxMoves }: Run, steps = 24, m = 0.01) {
  let d = 10, asked = 0, queue: number[] = [];
  const past: { born: number; c: number[] }[] = [], trace = [d];
  for (let t = 0; t < steps; t++) {
    if (boxMoves && t === 9) d += 3;
    let move: number;
    if (ensemble) {
      past.push({ born: t, c: chunk(d, k) });
      asked++;
      const guesses = past.filter((p) => t - p.born < k).map((p) => p.c[t - p.born]!);
      const weights = guesses.map((_, i) => Math.exp(-m * i));
      move = guesses.reduce((sum, g, i) => sum + g * weights[i]!, 0) / weights.reduce((a, b) => a + b, 0);
    } else {
      if (!queue.length) { queue = chunk(d, k); asked++; }
      move = queue.shift()!;
    }
    d -= move;
    trace.push(d);
  }
  const left = Math.abs(d);
  return { trace, asked, left, reached: left < 0.5 - 1e-9 };
}
