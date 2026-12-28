/** Pairing camera pictures with joint readings. Mirrors lesson-code/datasets/_streams.py. */
export const CAMERA_HZ = 30;
export type Stamp = 'arrival' | 'capture';
export type Rule = 'latest' | 'nearest' | 'interpolate';
export interface Pairing { stamp: Stamp; rule: Rule; jointHz: number; delayMs: number }

/** The true joint angle in degrees at time t in seconds. */
export const angle = (t: number) => 30 + 25 * Math.sin(Math.PI * t);

/** Each picture's time of taking and the angle paired with it. */
export function pairs({ stamp, rule, jointHz, delayMs }: Pairing) {
  const count = 4 * jointHz + 1;
  return Array.from({ length: 60 }, (_, i) => {
    const taken = (30 + i) / CAMERA_HZ;
    const stamped = taken + (stamp === 'arrival' ? delayMs / 1000 : 0);
    // The last reading at or before the picture's time stamp.
    const before = Math.min(count - 1, Math.floor((stamped + 1e-9) * jointHz));
    const a = before / jointHz, b = Math.min(count - 1, before + 1) / jointHz;
    let paired = angle(a);
    if (rule === 'nearest' && b - stamped < stamped - a) paired = angle(b);
    if (rule === 'interpolate' && b > a) paired = angle(a) + (angle(b) - angle(a)) * Math.min(1, Math.max(0, (stamped - a) / (b - a)));
    return { taken, paired, truth: angle(taken) };
  });
}
export const worstError = (p: Pairing) => Math.max(...pairs(p).map((s) => Math.abs(s.paired - s.truth)));
