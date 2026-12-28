/** The signal behind the touch lab. tests/unit/sen-force.test.ts checks it against lesson-code/force-touch/03_contact.py. */
export function noise(seed: number, count: number) {
  return Array.from({ length: count }, () => {
    let total = 0;
    for (let k = 0; k < 12; k++) { seed = (seed * 48271) % 2147483647; total += seed / 2147483647; }
    return total - 6;
  });
}
/** 100 readings each second for 2 s: two knocks, then a 2 N touch arriving at 1.00 s. */
export const signal = () => noise(7, 200).map((n, i) => Math.min(Math.max((i - 100) / 10, 0), 1) * 2 + (i === 30 || i === 65 ? 0.9 : 0) + 0.15 * n);
export const smooth = (force: number[], window: number) => force.map((_, i) => {
  const recent = force.slice(Math.max(0, i - window + 1), i + 1);
  return recent.reduce((a, b) => a + b, 0) / recent.length;
});
export function detect(threshold: number, window: number) {
  const at = smooth(signal(), window).findIndex((v) => v > threshold);
  if (at < 0) return { kind: 'missed' as const, at, delay: 0 };
  return at <= 100 ? { kind: 'false' as const, at, delay: 0 } : { kind: 'noticed' as const, at, delay: (at - 100) * 10 };
}
