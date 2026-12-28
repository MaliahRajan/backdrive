/** A particle filter in a looped corridor. tests/unit/particle-filter.test.ts checks it against lesson-code/particle-filter/. */
import { noise } from './flt-noise';

export const CORRIDOR = 10, DOORS = [1, 2.5, 6], HALF = 0.25, STEP = 0.5, JUMP = 4.3;
const MOTION_SD = 0.05;
export const atDoor = (x: number) => DOORS.some((d) => Math.abs(x - d) <= HALF);
export const likelihood = (x: number, saysDoor: boolean) => {
  const p = atDoor(x) ? 0.9 : 0.1;
  return saysDoor ? p : 1 - p;
};

/** As many particles as before, drawn in proportion to their weights with one random offset. */
export function resample(particles: number[], weights: number[], offset: number) {
  const step = weights.reduce((a, b) => a + b, 0) / particles.length;
  const chosen: number[] = [];
  let i = 0, running = weights[0]!;
  for (let k = 0; k < particles.length; k++) {
    const mark = (k + offset) * step;
    while (running < mark) running += weights[++i]!;
    chosen.push(particles[i]!);
  }
  return chosen;
}

const loop = (x: number) => ((x % CORRIDOR) + CORRIDOR) % CORRIDOR;
export function near(particles: number[], truth: number, reach = 0.5) {
  return particles.filter((x) => {
    const gap = Math.abs(x - truth) % CORRIDOR;
    return Math.min(gap, CORRIDOR - gap) <= reach;
  }).length / particles.length;
}

export interface Trial { n: number; fresh: number; actions: string }
/** `actions` has one letter for each event: S drive and look, K the robot is moved by hand. `fresh` is in per cent. */
export function replay({ n, fresh, actions }: Trial) {
  let seed = 4321;
  const uniform = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 10; i++) uniform();
  const gauss = noise(77);
  let particles = Array.from({ length: n }, () => uniform() * CORRIDOR);
  let truth = 0, says: boolean | null = null;
  const shares: number[] = [];
  for (const a of actions) {
    if (a === 'K') {
      truth = loop(truth + JUMP);
      says = null;
    } else {
      truth = loop(truth + STEP + MOTION_SD * gauss());
      says = uniform() < 0.9 ? atDoor(truth) : !atDoor(truth);
      const moved = particles.map((x) => loop(x + STEP + MOTION_SD * gauss()));
      particles = resample(moved, moved.map((x) => likelihood(x, says!)), uniform());
      if (fresh) particles = particles.map((x) => (uniform() < fresh / 100 ? uniform() * CORRIDOR : x));
    }
    shares.push(near(particles, truth));
  }
  return { particles, truth, says, shares, share: near(particles, truth) };
}
