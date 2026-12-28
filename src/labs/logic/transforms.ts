/** 2D homogeneous transforms behind the tf- labs. tests/unit/transforms.test.ts checks them against lesson-code/. */
export type M = number[][];
export interface P { x: number; y: number }

export const transform = (deg: number, x: number, y: number): M => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [[c, -s, x], [s, c, y], [0, 0, 1]];
};
export const multiply = (a: M, b: M): M => a.map((row) => [0, 1, 2].map((j) => row[0]! * b[0]![j]! + row[1]! * b[1]![j]! + row[2]! * b[2]![j]!));
export const apply = (T: M, p: P): P => ({ x: T[0]![0]! * p.x + T[0]![1]! * p.y + T[0]![2]!, y: T[1]![0]! * p.x + T[1]![1]! * p.y + T[1]![2]! });
/** Transpose the turn, and turn the negated shift. */
export const inverse = (T: M): M => {
  const [a, b] = [T[0]!, T[1]!];
  return [[a[0]!, b[0]!, -(a[0]! * a[2]! + b[0]! * b[2]!)], [a[1]!, b[1]!, -(a[1]! * a[2]! + b[1]! * b[2]!)], [0, 0, 1]];
};
/** The pose of an L-shaped part: turn then shift, or (wrongly) shift then turn. */
export const place = (deg: number, x: number, y: number, shiftFirst: boolean): M =>
  shiftFirst ? multiply(transform(deg, 0, 0), transform(0, x, y)) : multiply(transform(0, x, y), transform(deg, 0, 0));

/** The frame tree of the lesson, in metres: child to [parent, pose of child seen from parent]. */
export const TREE: Record<string, [string, M]> = {
  upper: ['table', transform(30, 0, 0)],
  fore: ['upper', transform(60, 0.2, 0)],
  camera: ['table', transform(-90, 0.1, 0.4)],
  cup: ['camera', transform(20, 0.12, 0.05)],
};
export const toRoot = (frame: string): M => {
  let T = transform(0, 0, 0);
  for (let f = frame; TREE[f]; f = TREE[f]![0]) T = multiply(TREE[f]![1], T);
  return T;
};
export const lookup = (a: string, b: string): M => multiply(inverse(toRoot(a)), toRoot(b));

/** A factor is written "to.from": the pose of `from` seen from `to`, as stored or inverted. */
export const FACTORS = Object.entries(TREE).flatMap(([child, [parent]]) => [`${parent}.${child}`, `${child}.${parent}`]);
export const factor = (name: string): M => {
  const [to, from] = name.split('.') as [string, string];
  return TREE[from]?.[0] === to ? TREE[from]![1] : inverse(TREE[to]![1]);
};
/** Do neighbouring names match all the way along? */
export const joins = (chain: string[]) => chain.every((f, i) => i === 0 || chain[i - 1]!.split('.')[1] === f.split('.')[0]);
export const product = (chain: string[]) => chain.reduce((T, f) => multiply(T, factor(f)), transform(0, 0, 0));
