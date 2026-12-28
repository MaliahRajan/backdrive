/** A tracer for the five-line program in the python-basics lab. tests/unit/python-basics.test.ts checks it against lesson-code/. */
export type Op = '>' | '>=' | '!=';
export interface Loop { start: number; move: number; op: Op }
/** Trips after which the lab gives up on a loop. */
export const MAX_TRIPS = 40;
export const STOP = 30;

export const keepGoing = (gap: number, op: Op) => (op === '>' ? gap > STOP : op === '>=' ? gap >= STOP : gap !== STOP);

/** Every line in the order it runs, with the gap after that line. Lines are numbered 0 to 4. */
export function trace({ start, move, op }: Loop) {
  let gap = start, trips = 0;
  const steps = [{ line: 0, gap }, { line: 1, gap }];
  for (;;) {
    const yes = keepGoing(gap, op);
    steps.push({ line: 2, gap });
    if (!yes || trips === MAX_TRIPS) break;
    gap -= move;
    trips++;
    steps.push({ line: 3, gap });
  }
  const runaway = keepGoing(gap, op);
  if (!runaway) steps.push({ line: 4, gap });
  return { steps, gap, trips, runaway };
}
