/** A cart, two models of it and a controller. Mirrors lesson-code/world-models/_world.py. */
export const DT = 0.05, STEPS = 60, LIMIT = 3, DRAG = 0.5;
export type Data = 'gentle' | 'hard';
/** The weights lesson-code/world-models/01_fit.py finds: push, speed, push beyond +3, push beyond -3. */
export const WEIGHTS: Record<Data, number[]> = {
  gentle: [0.99903, -0.503514, 0, 0],
  hard: [0.99941, -0.50354, -1.00012, 0.998176],
};
export type World = 'real' | Data;

export function accel(world: World, u: number, v: number) {
  if (world === 'real') return Math.min(Math.max(u, -LIMIT), LIMIT) - DRAG * v;
  const w = WEIGHTS[world];
  return w[0]! * u + w[1]! * v + w[2]! * Math.max(u - 3, 0) + w[3]! * Math.max(-u - 3, 0);
}

export function drive(world: World, kp: number, kd: number) {
  let x = 0, v = 0, sum = 0;
  const xs = [x];
  for (let i = 0; i < STEPS; i++) {
    v += DT * accel(world, kp * (1 - x) - kd * v, v);
    x += DT * v;
    xs.push(x);
    sum += Math.abs(1 - x);
  }
  return { xs, miss: sum / STEPS, far: Math.max(...xs) };
}
