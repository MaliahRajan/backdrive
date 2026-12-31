/** A leader arm moved by a person and a follower that copies it. Mirrors lesson-code/teleoperation/_follow.py. */
import { forward, length, sub, type P } from './arm';

export const START = [100, -50] as const;
export const END = [51.4, -91.2] as const;
/** The follower's elbow sits this many degrees low. */
export const OFFSET = -10;
export interface Setup { elbow: 1 | -1; add: number; delayMs: number; speed: number }

/** Where the person has the leader at time t (seconds): 2 s of smooth movement, then still. */
export function leader(t: number): [number, number] {
  const u = Math.min(Math.max(t / 2, 0), 1);
  const s = u * u * (3 - 2 * u);
  return [START[0] + (END[0] - START[0]) * s, START[1] + (END[1] - START[1]) * s];
}
export const hand = (q: readonly [number, number]): P => forward(q[0], q[1]).hand;

/** Three seconds in 20 ms steps. Distances in cm. */
export function follow({ elbow, add, delayMs, speed }: Setup) {
  const dt = 0.02;
  const late = Math.round(delayMs / 20);
  const q: [number, number] = [START[0], START[1]];
  const path: P[] = [hand(q)];
  const angles: [number, number][] = [[q[0], q[1]]];
  let gap = 0;
  for (let i = 1; i <= 150; i++) {
    const old = leader((i - late) * dt);
    const goal = [old[0], elbow * old[1] + add + OFFSET];
    for (const j of [0, 1] as const) q[j] += Math.min(Math.max(goal[j]! - q[j], -speed * dt), speed * dt);
    path.push(hand(q));
    angles.push([q[0], q[1]]);
    gap = Math.max(gap, length(sub(hand(q), hand(leader(i * dt)))));
  }
  return { miss: length(sub(hand(q), hand(END))), gap, path, q, angles };
}
