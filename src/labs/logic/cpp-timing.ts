/** The model behind the loop timing lab. tests/unit/cpp-robots.test.ts checks it against lesson-code/cpp-robots/04_timing.cpp. */
export const PERIOD = 20, TRIPS = 100, SLOW_MS = 65, SLOW_AT = 10;
export interface Loop { method: 'for' | 'until'; work: number; slow: boolean }

/** Start time of every trip and the total time, all in whole milliseconds. */
export function runLoop({ method, work, slow }: Loop) {
  const starts: number[] = [];
  let now = 0, next = 0;
  for (let k = 0; k < TRIPS; k++) {
    if (method === 'until') now = Math.max(now, next);
    starts.push(now);
    now += slow && k === SLOW_AT ? SLOW_MS : work;
    if (method === 'until') next += PERIOD;
    else now += PERIOD;
  }
  if (method === 'until') now = Math.max(now, next);
  const gaps = starts.slice(1).map((s, i) => s - starts[i]!);
  return { starts, gaps, total: now, shortest: Math.min(...gaps), longest: Math.max(...gaps) };
}
