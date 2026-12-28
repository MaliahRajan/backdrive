/** A toy instruction follower: one word in, one hand position out. Mirrors lesson-code/vla/_vla.py. */
export const WORDS = ['red', 'green', 'blue', 'scarlet', 'lime'] as const;
export type Word = (typeof WORDS)[number];
export type Vectors = 'robot' | 'text';
export const BLOCKS = [-15, -5, 17.5];
const ROBOT = Object.fromEntries(WORDS.map((w, i) => [w, WORDS.map((_, j) => (i === j ? 1 : 0))])) as Record<Word, number[]>;
const TEXT: Record<Word, number[]> = { red: [1, 0, 0], green: [0, 1, 0], blue: [0, 0, 1], scarlet: [0.9, 0.1, 0], lime: [0.1, 0.9, 0] };
export const table = (kind: Vectors) => (kind === 'robot' ? ROBOT : TEXT);

export function shares(match: number[][], vec: number[]) {
  const score = [0, 1, 2].map((c) => vec.reduce((a, v, r) => a + v * match[r]![c]!, 0));
  const top = Math.max(...score);
  const e = score.map((s) => Math.exp(s - top));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
}

export function train(kind: Vectors, steps = 300, rate = 0.5) {
  const words = table(kind);
  const match = words.red.map(() => [0, 0, 0]);
  for (let s = 0; s < steps; s++) {
    (['red', 'green', 'blue'] as const).forEach((w, i) => {
      const p = shares(match, words[w]);
      match.forEach((row, r) => row.forEach((_, c) => { row[c] = row[c]! + rate * words[w][r]! * ((c === i ? 1 : 0) - p[c]!); }));
    });
  }
  return match;
}
export const toToken = (x: number, bins: number) => Math.min(Math.max(Math.floor(((x + 20) / 40) * bins), 0), bins - 1);
export const fromToken = (k: number, bins: number) => -20 + (k + 0.5) * (40 / bins);

/** The block a word means: scarlet is red, lime is green. */
export const meant = (w: Word) => ({ red: 0, scarlet: 0, green: 1, lime: 1, blue: 2 })[w];

export function follow(word: Word, kind: Vectors, bins: number) {
  const p = shares(train(kind), table(kind)[word]);
  const wanted = p.reduce((a, v, i) => a + v * BLOCKS[i]!, 0);
  const token = toToken(wanted, bins);
  const hand = fromToken(token, bins);
  const miss = Math.abs(hand - BLOCKS[meant(word)]!);
  return { p, wanted, token, hand, miss, hit: miss <= 2, chose: p[meant(word)]! > 0.5 };
}
