/** The selections and reductions in the python-numpy lab. tests/unit/python-numpy.test.ts checks them against lesson-code/. */
export const READINGS = [92, 81, 67, 55, 0, 34, 28, 26];
export type How = 'all' | 'slice' | 'gt0' | 'lt30' | 'gt30';
export type Reduce = 'min' | 'max' | 'mean';
export interface Pick { how: How; from: number; to: number; reduce: Reduce }

export function picked({ how, from, to }: Pick) {
  return READINGS.map((v, i) => how === 'all' || (how === 'slice' ? i >= from && i < to : how === 'gt0' ? v > 0 : how === 'lt30' ? v < 30 : v > 30));
}
/** null when nothing is selected. */
export function result(s: Pick): number | null {
  const keep = picked(s);
  const v = READINGS.filter((_, i) => keep[i]);
  if (!v.length) return null;
  return s.reduce === 'min' ? Math.min(...v) : s.reduce === 'max' ? Math.max(...v) : v.reduce((a, b) => a + b, 0) / v.length;
}
export function expression(s: Pick) {
  const sel = { all: 'r', slice: `r[${s.from}:${s.to}]`, gt0: 'r[r > 0]', lt30: 'r[r < 30]', gt30: 'r[r > 30]' }[s.how];
  return `${sel}.${s.reduce}()`;
}
