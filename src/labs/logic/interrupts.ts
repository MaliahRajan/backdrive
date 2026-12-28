/** Counting one second of pulses from a wheel sensor, in whole microseconds. Matches lesson-code/interrupts-timers/01_count.py. */
export const SECOND = 1_000_000;

export interface Pulses { rate: number; loopMs: number; isr: number }
const period = (rate: number) => Math.round(SECOND / rate);
/** The signal is low for the first half of each period and high for the second. */
const high = (t: number, p: number) => 2 * (t % p) >= p;
export function sent(rate: number) {
  const p = period(rate);
  return Math.floor((SECOND - 1 - Math.ceil(p / 2)) / p) + 1;
}
/** Look once per trip round the loop and count each change from low to high. */
export function polled({ rate, loopMs }: Pulses) {
  let was = false, count = 0;
  for (let t = 0; t < SECOND; t += loopMs * 1000) {
    const now = high(t, period(rate));
    if (now && !was) count++;
    was = now;
  }
  return count;
}
/** The hardware calls a handler on each rising edge. One further edge can wait while it runs. */
export function interrupted({ rate, isr }: Pulses) {
  const p = period(rate);
  let free = 0, waiting = false, count = 0;
  for (let n = 0, edge = Math.ceil(p / 2); n < sent(rate); n++, edge += p) {
    if (waiting && free <= edge) { waiting = false; count++; free += isr; }
    if (free <= edge) { count++; free = edge + isr; }
    else waiting = true;
  }
  if (waiting) count++;
  return count;
}
/** Percentage of the second spent inside the handler. */
export const busy = (p: Pulses) => Math.min(100, Math.round((interrupted(p) * p.isr) / (SECOND / 100)));
