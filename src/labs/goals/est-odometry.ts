import { square } from '../logic/odometry';

export const tasks = [
  { id: 'twoway', task: 'With the ruler numbers (16.00 cm and 0.0%), drive the dry square turning left, then turning right.' },
  { id: 'tune', task: 'Find one pair of numbers that brings the robot within 2 cm of the start on the dry floor, turning both ways.' },
  { id: 'slip', task: 'Then keep a pair that passed, and on the slippery floor get two runs whose misses differ by 4 cm or more.' },
];

/** `width` in cm and `fix` in per cent; `seed` 0 is the dry floor. */
export interface Run { width: number; fix: number; way: 1 | -1; seed: number }
export const encode = (r: Run) => `${r.width}|${r.fix}|${r.way}|${r.seed}`;
export function decode(t: string): Run {
  const [width, fix, way, seed] = t.split('|').map(Number);
  return { width: width!, fix: fix!, way: way === -1 ? -1 : 1, seed: seed! };
}
export const drive = (r: Run) => square(r.width / 100, r.fix / 100, r.way, r.seed);

/** `history` holds one entry for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map(decode).map((r) => ({ ...r, miss: drive(r).miss, pair: `${r.width}|${r.fix}` }));
  const done: string[] = [];
  const dry = runs.filter((r) => r.seed === 0);
  const ruler = dry.filter((r) => r.width === 16 && r.fix === 0);
  if (ruler.some((r) => r.way === 1) && ruler.some((r) => r.way === -1)) done.push('twoway');
  const good = new Set(dry.filter((r) => r.way === 1 && r.miss < 2 && dry.some((o) => o.pair === r.pair && o.way === -1 && o.miss < 2)).map((r) => r.pair));
  if (good.size) done.push('tune');
  const wet = runs.filter((r) => r.seed > 0 && good.has(r.pair));
  if (wet.some((a) => wet.some((b) => a.pair === b.pair && a.way === b.way && Math.abs(a.miss - b.miss) >= 4))) done.push('slip');
  return done;
}
