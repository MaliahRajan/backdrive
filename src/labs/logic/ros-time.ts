/** A small model of looking a transform up in time. tests/unit/ros-time.test.ts checks it against lesson-code/. Not tf2. */
export type Motion = 'still' | 'drive' | 'turn';
export type When = 'latest' | 'stamp' | 'now';
export const NOW = 20;          // seconds since the nodes started
export const LAG = 0.03;        // the newest transform to arrive is this old
export const KEEP = 10;         // seconds of history in the buffer
export const SPEED = 0.5;       // m/s
export const RATE = 1;          // rad/s
export const CAMERA = 0.1;      // camera ahead of the robot's centre, m
export const SEEN = 2;          // cup this far straight ahead of the camera, m

/** The robot's pose in the odom frame at time t. */
export function basePose(motion: Motion, t: number) {
  return { x: motion === 'drive' ? SPEED * t : 0, y: 0, yaw: motion === 'turn' ? RATE * t : 0 };
}
/** Where the cup is in odom, if the robot's pose at time t is used. */
export function place(motion: Motion, t: number): [number, number] {
  const p = basePose(motion, t), r = CAMERA + SEEN;
  return [p.x + r * Math.cos(p.yaw), p.y + r * Math.sin(p.yaw)];
}

export interface Look { ok: boolean; error: number; why: '' | 'future' | 'past' }
export function lookup(motion: Motion, delay: number, when: When): Look {
  const stamp = NOW - delay, latest = NOW - LAG;
  const t = when === 'latest' ? latest : when === 'stamp' ? stamp : NOW;
  if (t > latest + 1e-9) return { ok: false, error: 0, why: 'future' };
  if (t < latest - KEEP - 1e-9) return { ok: false, error: 0, why: 'past' };
  const [x, y] = place(motion, t), [tx, ty] = place(motion, stamp);
  return { ok: true, error: Math.hypot(x - tx, y - ty), why: '' };
}
