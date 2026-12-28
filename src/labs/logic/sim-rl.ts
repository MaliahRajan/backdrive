/** The small models behind the simulation and learning labs. tests/unit/sim-rl.test.ts checks them against lesson-code/. */

export interface Floor { k: number; ratio: number; dtMs: number }
/** A 0.2 kg box falls 10 cm on to a spring-and-damper floor for one second. Depth and rebound are in mm. */
export function drop({ k, ratio, dtMs }: Floor) {
  const mass = 0.2, g = 9.81, dt = dtMs / 1000;
  const damping = 2 * ratio * Math.sqrt(k * mass);
  let height = 0.1, speed = 0, deepest = 0, rebound = 0, hit = false;
  const path: [number, number][] = [[0, height * 1000]];
  const steps = Math.round(1 / dt);
  for (let i = 1; i <= steps; i++) {
    let force = 0;
    if (height < 0) {
      hit = true;
      force = Math.max(0, -k * height - damping * speed);
    }
    speed += (force / mass - g) * dt;
    height += speed * dt;
    deepest = Math.max(deepest, -height);
    if (hit) rebound = Math.max(rebound, height);
    path.push([i * dt, height * 1000]);
  }
  return { path, deepest: deepest * 1000, rebound: rebound * 1000 };
}

export type Device = 'cpu' | 'gpu';
/** Invented microseconds for a pretend computer to step every world once. */
export function batchTime(worlds: number, device: Device, copy: boolean) {
  if (device === 'cpu') return Math.ceil(worlds / 8) * 20;
  return 500 + 0.05 * worlds + (copy ? 200 + 0.5 * worlds : 0);
}
export const batchRate = (worlds: number, device: Device, copy: boolean) => (worlds / batchTime(worlds, device, copy)) * 1e6;
/** The pretend graphics card holds 8 GB and each world takes 1 MB of it. */
export const fits = (worlds: number, device: Device) => device === 'cpu' || worlds <= 8000;

/** Steps survived (up to 200) by the rule: push against ka × angle + kv × speed. */
export function episode(ka: number, kv: number, lean: number) {
  let angle = lean, speed = 0;
  const path: [number, number][] = [[0, angle]];
  for (let t = 0; t < 200; t++) {
    const s = ka * angle + kv * speed;
    const torque = s > 0 ? -0.4 : s < 0 ? 0.4 : 0;
    speed += ((9.81 / 0.2) * Math.sin(angle) + torque / (0.5 * 0.2 ** 2)) * 0.02;
    angle += speed * 0.02;
    path.push([(t + 1) * 0.02, angle]);
    if (Math.abs(angle) > 0.5) return { steps: t, path };
  }
  return { steps: 200, path };
}
export const STARTS = [0.05, 0.15, -0.25];
export const total = (ka: number, kv: number) => STARTS.reduce((sum, lean) => sum + episode(ka, kv, lean).steps, 0);

/** A small random number maker that gives the same numbers in Python and here. */
export function chances(seed: number) {
  let state = seed;
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 10; i++) next();
  return next;
}

/** Random search from zero: the gains and score kept after `tries` nudges. */
export function search(tries: number) {
  const chance = chances(2026);
  let ka = 0, kv = 0, best = total(0, 0);
  for (let n = 0; n < tries; n++) {
    const a = ka + (2 * chance() - 1), b = kv + (2 * chance() - 1);
    const s = total(a, b);
    if (s > best) [ka, kv, best] = [a, b, s];
  }
  return { ka, kv, best };
}

export interface Learner { epsilon: number; alpha: number; gamma: number; episodes: number }
/** Q-learning on seven places: +1 for reaching place 0, +10 for place 6, starting at place 2. */
export function learn({ epsilon, alpha, gamma, episodes }: Learner) {
  const chance = chances(2026);
  const q: [number, number][] = Array.from({ length: 7 }, () => [0, 0]);
  let found = 0;
  for (let e = 0; e < episodes; e++) {
    let place = 2;
    for (let t = 0; t < 100; t++) {
      const [left, right] = q[place]!;
      const a = chance() < epsilon || left === right ? (chance() < 0.5 ? 0 : 1) : left > right ? 0 : 1;
      const there = place + (a === 1 ? 1 : -1);
      const end = there === 0 || there === 6;
      const reward = there === 0 ? 1 : there === 6 ? 10 : 0;
      const future = end ? 0 : Math.max(...q[there]!);
      q[place]![a] += alpha * (reward + gamma * future - q[place]![a]);
      place = there;
      if (end) break;
    }
    if (place === 6) found++;
  }
  return { q, found };
}
/** Where the greedy choice leads from place 2: 0, 6, or null if it has no preference or goes round. */
export function route(q: [number, number][]) {
  let place = 2;
  for (let i = 0; i < 10; i++) {
    const [left, right] = q[place]!;
    if (left === right) return null;
    place += right > left ? 1 : -1;
    if (place === 0 || place === 6) return place;
  }
  return null;
}
