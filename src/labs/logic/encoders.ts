/** The maths of the encoders lesson, matching lesson-code/encoders. */
export const ORDER = [0b00, 0b10, 0b11, 0b01] as const;

/** +1 or -1 for one step, 0 for none, null if both signals changed. */
export function decode(before: number, after: number): number | null {
  const at = (s: number) => ORDER.indexOf(s as (typeof ORDER)[number]);
  const move = (at(after) - at(before) + 4) % 4;
  return [0, 1, null, -1][move] as number | null;
}

export function sample(edgeRate: number, sampleRate: number, seconds = 1) {
  let before: number = ORDER[0], count = 0, errors = 0;
  for (let k = 1; k <= sampleRate * seconds; k++) {
    const after = ORDER[Math.floor((k * edgeRate) / sampleRate) % 4]!;
    const step = decode(before, after);
    if (step === null) errors++;
    else count += step;
    before = after;
  }
  return { count, errors };
}

/** Speed estimates (rad/s) from the whole counts that arrive in each window. */
export function speedByCounting(period: number, windows: number, speed: number, cpr: number) {
  const seen = Array.from({ length: windows + 1 }, (_, k) => Math.floor((speed * k * period * cpr) / (2 * Math.PI)));
  return seen.slice(1).map((c, i) => ((c - seen[i]!) * 2 * Math.PI) / (cpr * period));
}

/** Shortest signed move between two readings. Valid for moves under half a turn. */
export function change(before: number, after: number, counts = 4096) {
  const half = counts / 2;
  return ((((after - before + half) % counts) + counts) % counts) - half;
}

export function angleError(degrees: number, offset = 0, gain = 1) {
  const a = (degrees * Math.PI) / 180;
  const measured = (Math.atan2(gain * Math.sin(a) + offset, Math.cos(a)) * 180) / Math.PI;
  return ((((measured - degrees + 180) % 360) + 360) % 360) - 180;
}
