/** The small models behind the voltage, battery and fuse labs. tests/unit/electronics.test.ts checks them against lesson-code/. */

/** Current from an ideal source into one resistance. */
export const current = (volts: number, ohms: number) => volts / ohms;

export const PACK_V = 11.1, REGULATOR = 0.85, USABLE = 0.8;
export interface Load { ah: number; computer: number; motor: number; c: number }
/** `computer` is amps at 5 V, `motor` is amps in each of two motors at pack voltage. All example figures. */
export function battery({ ah, computer, motor, c }: Load) {
  const watts = (5 * computer) / REGULATOR + 2 * PACK_V * motor;
  const amps = watts / PACK_V;
  const limit = c * ah;
  const minutes = watts === 0 ? Infinity : ((PACK_V * ah * USABLE) / watts) * 60;
  return { watts, amps, limit, minutes, over: amps > limit + 1e-9 };
}

export const RATINGS = [2, 3, 4, 5, 7.5, 10, 15, 20, 25, 30];
export const MARGIN = 0.75;
export type Outcome = 'runs' | 'blows' | 'hot';
/** A simplified fuse: it blows at once above its rating. */
export const fused = (amps: number, fuse: number, wire: number): Outcome => (amps > fuse ? 'blows' : amps > wire ? 'hot' : 'runs');
/** The smallest rating that leaves the margin and does not exceed what the wire carries. */
export const rightFuse = (normal: number, wire: number) => RATINGS.find((r) => r * MARGIN >= normal && r <= wire);

/** A made-up robot for which some rating works. `random` returns 0 up to 1. */
export function robot(random: () => number) {
  for (;;) {
    const wire = [5, 8, 15, 30][Math.floor(random() * 4)]!;
    const normal = (10 + Math.floor(random() * 200)) / 10;
    if (rightFuse(normal, wire) !== undefined) return { normal, wire };
  }
}

export interface Question { q: string; answer: number; within: number; unit: string }
const pick = (random: () => number, from: number, to: number) => from + Math.floor(random() * (to - from + 1));
export function ohmQuestion(random: () => number): Question {
  const volts = pick(random, 3, 24), a = pick(random, 20, 60), b = pick(random, 20, 60);
  const series = random() < 0.5;
  const ohms = series ? a + b : (a * b) / (a + b);
  return { q: `A ${volts} V source feeds a ${a} Ω and a ${b} Ω resistor ${series ? 'in series' : 'in parallel'}. What total current does the source give?`, answer: volts / ohms, within: 0.006, unit: 'A' };
}
export function ohmFirstQuestion(random: () => number): Question {
  const volts = pick(random, 3, 24), ohms = pick(random, 8, 90);
  return { q: `A ${volts} V source is across a ${ohms} Ω resistor. What current flows?`, answer: volts / ohms, within: 0.006, unit: 'A' };
}
export function runtimeQuestion(random: () => number): Question {
  const ah = pick(random, 10, 60) / 10, watts = pick(random, 8, 45);
  return { q: `An 11.1 V, ${ah.toFixed(1)} Ah pack feeds a steady ${watts} W. Planning to use 80% of its stored energy, how many minutes does it run?`, answer: ((11.1 * ah * 0.8) / watts) * 60, within: 1, unit: 'minutes' };
}
export const right = (typed: string, q: Question) => typed.trim() !== '' && Math.abs(Number(typed) - q.answer) <= q.within;
