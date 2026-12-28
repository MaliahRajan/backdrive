/** The maths behind the noise lab. tests/unit/sen-noise.test.ts checks it against lesson-code/sensor-noise/. */
export const TRUE = 50;
/** The fifty readings printed by lesson-code/sensor-noise/01_readings.py, in cm. */
export const DATA = [48.8, 50.4, 51.0, 49.5, 48.7, 49.9, 50.5, 51.1, 48.8, 48.7, 50.7, 50.5, 51.5, 51.0, 49.9, 49.7, 52.6, 49.7, 49.2, 48.9, 50.1, 50.1, 49.7, 49.9, 50.3, 50.7, 51.1, 50.2, 48.2, 50.7, 48.6, 49.8, 48.5, 50.0, 49.2, 50.2, 53.3, 50.0, 50.8, 48.7, 49.7, 50.7, 49.9, 50.4, 50.1, 49.0, 50.6, 49.2, 51.9, 49.5];
export const WILD = 20;
export const OFFSET = 2;

export type Method = 'one' | 'mean' | 'median';
export interface Take { method: Method; n: number; outliers: boolean; bias: boolean }

export const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
export function median(v: number[]) {
  const s = [...v].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}
export const stdev = (v: number[]) => Math.sqrt(v.reduce((a, x) => a + (x - mean(v)) ** 2, 0) / (v.length - 1));

/** The first n readings. With outliers on, every eighth one (the 4th, 12th, ...) is a wild echo. */
export const readings = ({ n, outliers, bias }: Take) =>
  DATA.slice(0, n).map((r, i) => (outliers && i % 8 === 3 ? WILD : r) + (bias ? OFFSET : 0));

export function take(t: Take) {
  const used = readings(t.method === 'one' ? { ...t, n: 1 } : t);
  const estimate = t.method === 'median' ? median(used) : mean(used);
  return { used, estimate, error: estimate - TRUE };
}

export const encode = (t: Take) => [t.method, t.n, Number(t.outliers), Number(t.bias)].join('|');
export function decode(s: string): Take {
  const [method, n, outliers, bias] = s.split('|');
  return { method: method as Method, n: Number(n), outliers: outliers === '1', bias: bias === '1' };
}
