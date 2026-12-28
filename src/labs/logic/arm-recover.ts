/** A made-up picking station. Mirrors lesson-code/failure-recovery/_jobs.py. */
export const MISSING = 0.05, BAD_VIEW = 0.2, FIX = 0.8, SLIP = 0.1, MOST = 5;

export interface Policy { check: 'none' | 'width' | 'both'; recovery: 'stop' | 'same' | 'look'; limit: number }

function random(seed: number) {
  let state = (seed * 1000003) % 2147483647;
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) next();
  return next;
}

export function shift({ check, recovery, limit }: Policy, jobs = 200, seed = 1) {
  const next = random(seed);
  const count = { placed: 0, help: 0, falseDone: 0, attempts: 0 };
  for (let j = 0; j < jobs; j++) {
    const present = next() >= MISSING;
    let goodView = next() >= BAD_VIEW;
    // the luck of the whole job is drawn first, so every policy meets the same jobs
    const tries = Array.from({ length: MOST + 1 }, () => [next() < SLIP, next() < FIX] as const);
    for (let attempts = 1; ; attempts++) {
      const [slipped, looked] = tries[attempts - 1]!;
      const missed = !(present && goodView);
      const placed = !missed && !slipped;
      const seen = (check !== 'none' && missed) || (check === 'both' && !placed);
      if (!seen || recovery === 'stop' || attempts > limit) {
        count[!seen ? (placed ? 'placed' : 'falseDone') : 'help']++;
        count.attempts += attempts;
        break;
      }
      if (recovery === 'look') goodView = goodView || looked;
    }
  }
  return count;
}
