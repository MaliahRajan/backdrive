/** A square driven on trust in the wheels. tests/unit/odometry.test.ts checks it against lesson-code/odometry/. */
import { noise } from './flt-noise';

export const WIDTH_TRUE = 0.1625, RIGHT_BIGGER = 0.004, SLIP = 0.015;
export interface Pose { x: number; y: number; heading: number }

export function arc(p: Pose, left: number, right: number, width: number): Pose {
  const ds = (left + right) / 2, turn = (right - left) / width;
  if (Math.abs(turn) < 1e-9) return { x: p.x + ds * Math.cos(p.heading), y: p.y + ds * Math.sin(p.heading), heading: p.heading };
  const r = ds / turn, heading = p.heading + turn;
  return { x: p.x + r * (Math.sin(heading) - Math.sin(p.heading)), y: p.y - r * (Math.cos(heading) - Math.cos(p.heading)), heading };
}

/** `width` in m, `fix` as a fraction added to the right wheel, `way` 1 left or -1 right. `seed` above 0 means a slippery floor. */
export function square(width: number, fix: number, way: 1 | -1, seed = 0) {
  const gauss = noise(seed * 1009 + 7);
  if (seed) for (let i = 0; i < 10; i++) gauss();
  let pose: Pose = { x: 0, y: 0, heading: 0 };
  const path: Pose[] = [pose];
  for (let move = 0; move < 8; move++) {
    const half = (way * width * Math.PI) / 4;
    let left = move % 2 ? -half : 1;
    let right = ((move % 2 ? half : 1) * (1 + RIGHT_BIGGER)) / (1 + fix);
    if (seed) {
      left *= 1 - SLIP * Math.abs(gauss());
      right *= 1 - SLIP * Math.abs(gauss());
    }
    // Draw in short pieces so that the path on screen follows the curve.
    const from = pose;
    for (let i = 1; i <= 10; i++) {
      pose = arc(from, (left * i) / 10, (right * i) / 10, WIDTH_TRUE);
      path.push(pose);
    }
  }
  const end = path.at(-1)!;
  return { path, miss: 100 * Math.hypot(end.x, end.y) };
}
