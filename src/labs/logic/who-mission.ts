// The toy fetching job from lesson-code/capstone/01_mission.py. Every chance and time is invented.
export interface Mission { threshold: number; retries: number; check: 'none' | 'any' | 'width'; marker: boolean }
export type Outcome = 'done' | 'gave up' | 'wrong';

function rng(seed: number) {
  let state = (seed * 7919) % 2147483647;
  for (let i = 0; i < 3; i++) state = (state * 48271) % 2147483647;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}
function look(draw: () => number, threshold: number) {
  const boxes: [string, number][] = [['block', 0.5 + 0.5 * draw()], ['mug', 0.2 + 0.6 * draw()]];
  if (draw() < 0.5) boxes.reverse();
  return boxes.find(([, sure]) => sure >= threshold)?.[0] ?? null;
}
/** What happened in one run, for the picture: what was in the jaws and how far from home it stopped (cm). */
export interface Ending { holding: string | null; off: number | null }
export function trial(seed: number, { threshold, retries, check, marker }: Mission): [Outcome, number, Ending] {
  const draw = rng(seed);
  let seconds = 10, holding: string | null = null, tries = 0;
  while (tries <= retries) {
    let seen: string | null = null;
    for (let i = 0; i < 3 && !seen; i++) { seconds += 2; seen = look(draw, threshold); }
    if (!seen) return ['gave up', seconds, { holding: null, off: null }];
    seconds += 5;
    tries++;
    holding = 3.5 * draw() > 2.0 ? null : seen;
    if (check === 'none' || (check === 'any' && holding) || (check === 'width' && holding === 'block')) break;
    holding = null;
  }
  if (check !== 'none' && holding === null) return ['gave up', seconds, { holding: null, off: null }];
  seconds += marker ? 13 : 10;
  const off = (marker ? 4 : 25) * draw();
  return [holding === 'block' && off <= 10 ? 'done' : 'wrong', seconds, { holding, off }];
}
export function run(settings: Mission, trials = 20) {
  const results = Array.from({ length: trials }, (_, i) => trial(1000 + i, settings));
  const count = { done: 0, 'gave up': 0, wrong: 0 };
  for (const [o] of results) count[o]++;
  return { count, seconds: results.reduce((a, [, s]) => a + s, 0) / trials, outcomes: results.map(([o]) => o) };
}
