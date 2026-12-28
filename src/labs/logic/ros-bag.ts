/** A small model of recording and replay. tests/unit/ros-bag.test.ts checks it against lesson-code/. Not rosbag2. */
export interface Setup { record: 'distance' | 'cmd' | 'both'; live: boolean; stop: number }
export const RECORDED_STOP = 0.3;
/** The recorded run: the distance falls from 1.00 m in steps of 0.05 m, ten times a second. */
export const readings = Array.from({ length: 17 }, (_, i) => Math.round(100 - 5 * i) / 100);
/** A live sensor, left running, sees an empty room. */
export const LIVE = 1.2;

export interface Play { got: number; stopAt: number | null; moving: boolean[]; flips: number }

/** What a new driver does when the bag is replayed into it. */
export function play(s: Setup): Play {
  const heard: number[] = [];
  let stopAt: number | null = null;
  readings.forEach((d, i) => {
    const messages = [...(s.record !== 'cmd' ? [d] : []), ...(s.live ? [LIVE] : [])];
    for (const m of messages) {
      heard.push(m);
      if (stopAt === null && m <= s.stop + 1e-9) stopAt = i / 10;
    }
  });
  const moving = heard.map((m) => m > s.stop + 1e-9);
  return { got: heard.length, stopAt, moving, flips: moving.filter((m, i) => i > 0 && m !== moving[i - 1]).length };
}
