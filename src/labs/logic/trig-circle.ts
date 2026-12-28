/** The maths of the trigonometry lab. tests/unit/trigonometry.test.ts checks it against lesson-code/. */
export type Method = 'atan' | 'atan2';
export interface Link { angle: number; radius: number; method: Method }

export const rad = (deg: number) => (deg * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;

/** End point in metres, arc from the x axis in metres, and the angle in degrees recovered from the point. */
export function solve({ angle, radius, method }: Link) {
  const x = radius * Math.cos(rad(angle)), y = radius * Math.sin(rad(angle));
  const back = deg(method === 'atan' ? Math.atan(y / x) : Math.atan2(y, x));
  const miss = Math.abs(back - angle) % 360;
  return { x, y, arc: radius * Math.abs(rad(angle)), back, wrong: Math.min(miss, 360 - miss) > 0.5 };
}
