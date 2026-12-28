/** The network of lesson-code/training-networks/_net.py, in the browser. Checked against its output by tests/unit/net.test.ts. */
export interface Set2 { X: [number, number][]; y: number[] }
export interface Net { W1: number[][]; b1: number[]; W2: number[][]; b2: number[] }

function random(seed: number) {
  let state = seed;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

export function data(count: number, seed: number, wrong = 0): Set2 {
  const next = random(seed), X: [number, number][] = [], y: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = 2 * next() - 1, b = 2 * next() - 1;
    let label = a * a + b * b < 0.5 ? 1 : 0;
    if (next() < wrong) label = 1 - label;
    X.push([a, b]);
    y.push(label);
  }
  return { X, y };
}

export function start(hidden: number, seed = 7): Net {
  const next = random(seed);
  const draw = (n: number) => Array.from({ length: n }, () => 2 * next() - 1);
  const rows = (flat: number[], width: number) => Array.from({ length: flat.length / width }, (_, i) => flat.slice(i * width, (i + 1) * width));
  return { W1: rows(draw(2 * hidden), 2), b1: draw(hidden), W2: rows(draw(2 * hidden), hidden), b2: [0, 0] };
}

/** Sums, hidden outputs and the two shares for one input. */
export function forward(p: Net, x: [number, number]) {
  const z = p.W1.map((w, j) => w[0]! * x[0] + w[1]! * x[1] + p.b1[j]!);
  const h = z.map((v) => Math.max(0, v));
  const s = p.W2.map((w, k) => w.reduce((sum, v, j) => sum + v * h[j]!, p.b2[k]!));
  const top = Math.max(...s), e = s.map((v) => Math.exp(v - top)), total = e[0]! + e[1]!;
  return { z, h, share: e.map((v) => v / total) };
}

export const loss = (p: Net, { X, y }: Set2) => -X.reduce((sum, x, i) => sum + Math.log(forward(p, x).share[y[i]!]! + 1e-12), 0) / y.length;
export const accuracy = (p: Net, { X, y }: Set2) => X.filter((x, i) => (forward(p, x).share[1]! > forward(p, x).share[0]! ? 1 : 0) === y[i]).length / y.length;

/** One full batch step of gradient descent; changes p. */
export function step(p: Net, { X, y }: Set2, rate: number) {
  const n = y.length, H = p.b1.length;
  const gW1 = p.W1.map(() => [0, 0]), gb1 = new Array<number>(H).fill(0);
  const gW2 = p.W2.map(() => new Array<number>(H).fill(0)), gb2 = [0, 0];
  X.forEach((x, i) => {
    const { z, h, share } = forward(p, x);
    const dS = share.map((v, k) => (v - (y[i] === k ? 1 : 0)) / n);
    dS.forEach((d, k) => { gb2[k]! += d; h.forEach((v, j) => { gW2[k]![j]! += d * v; }); });
    for (let j = 0; j < H; j++) {
      const dH = z[j]! > 0 ? dS[0]! * p.W2[0]![j]! + dS[1]! * p.W2[1]![j]! : 0;
      gb1[j]! += dH;
      gW1[j]![0]! += dH * x[0];
      gW1[j]![1]! += dH * x[1];
    }
  });
  for (let j = 0; j < H; j++) {
    p.b1[j]! -= rate * gb1[j]!;
    for (let c = 0; c < 2; c++) p.W1[j]![c]! -= rate * gW1[j]![c]!;
    for (let k = 0; k < 2; k++) p.W2[k]![j]! -= rate * gW2[k]![j]!;
  }
  for (let k = 0; k < 2; k++) p.b2[k]! -= rate * gb2[k]!;
}

export const SETS = { clean: () => data(200, 11), noisy: () => data(24, 5, 0.15) };
export const testSet = () => data(400, 99);
