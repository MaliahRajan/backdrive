/** A board that blinks a light and watches a button, simulated in whole milliseconds. Matches lesson-code/firmware/01_blink.cpp. */
export const RUN = 3000;
export const TIMEOUT = 500;

export type Method = 'delay' | 'clock';
export interface Blink { method: Method; half: number; press: number; length: number }

/** When the program looks at the button, and when the press is first seen (or null). */
export function watch({ method, half, press, length }: Blink) {
  const step = method === 'delay' ? 2 * half : 1;
  for (let now = 0; now < RUN; now += step) if (now >= press && now < press + length) return { seen: now, step };
  return { seen: null, step };
}

/** A healthy trip lasts two delays. A watchdog with a shorter limit resets a program that is working. */
export const resetsHealthy = ({ method, half, watchdog }: Pick<Blink, 'method' | 'half'> & { watchdog: boolean }) => watchdog && method === 'delay' && 2 * half > TIMEOUT;

export interface Hang { watchdog: boolean; stuckAt: number | null }
/** How long, in ms, the motor stays on after the program stops doing its work. */
export function motorAfterHang({ watchdog, stuckAt }: Hang) {
  if (stuckAt === null) return 0;
  return watchdog ? TIMEOUT : RUN - stuckAt;
}
