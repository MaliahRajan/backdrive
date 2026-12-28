// Head-on approach of a hand and a robot. A teaching model with made-up numbers, not from any standard.
export const BRAKING = 1.0; // m/s²
export interface Approach { distance: number; robot: number; hand: number; reaction: number }

export const needed = ({ robot, hand, reaction }: Approach) =>
  hand * (reaction + robot / BRAKING) + robot * reaction + robot ** 2 / (2 * BRAKING);

/** `spare` is the room left once the robot is still; `speed` is the robot's speed if the hand got there first. */
export function approach(a: Approach) {
  const spare = a.distance - needed(a);
  if (spare >= -1e-9) return { safe: true, spare: Math.max(0, spare), speed: 0 };
  const closing = a.hand + a.robot;
  const rest = a.distance - closing * a.reaction;
  if (rest <= 0) return { safe: false, spare, speed: a.robot };
  const t = (closing - Math.sqrt(closing ** 2 - 2 * BRAKING * rest)) / BRAKING;
  return { safe: false, spare, speed: Math.max(0, a.robot - BRAKING * t) };
}
