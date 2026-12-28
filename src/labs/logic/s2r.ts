/** One joint swinging from hanging, shared by the labs of the "To the real robot" lessons. Matches lesson-code. */
const DT = 0.005;
const RAD = 180 / Math.PI;
const clamp = (x: number) => Math.max(-2, Math.min(2, x));

// --- Domain randomisation: lesson-code/domain-randomisation/_joint.py ---
export const KPS = [1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12];
export const KDS = [0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6];
export interface World { mass: number; delay: number }
export const ROBOT: World = { mass: 0.62, delay: 35 };

export function reach(kp: number, kd: number, { mass, delay }: World) {
  const inertia = mass * 0.2 ** 2, weight = mass * 9.81 * 0.2, late = Math.floor(delay / 5);
  let angle = 0, speed = 0, total = 0, torque = 0;
  const sent: number[] = [], angles: number[] = [];
  for (let i = 0; i < 300; i++) {
    if (i % 4 === 0) torque = clamp(kp * (1 - angle) - kd * speed + 0.981 * Math.sin(angle));
    sent.push(torque);
    const push = i >= late ? sent[i - late]! : 0;
    const drag = 0.05 * speed + 0.03 * Math.tanh(speed / 0.1);
    speed += ((push - drag - weight * Math.sin(angle)) / inertia) * DT;
    angle += speed * DT;
    total += Math.abs(1 - angle);
    angles.push(angle);
  }
  return { error: (total / 300) * RAD, angles };
}

export const MASSES = { none: [0.5], narrow: [0.4, 0.5, 0.6, 0.7], wide: [0.2, 0.5, 1] };
export const DELAYS = { none: [0], narrow: [0, 10, 20, 30, 40], wide: [0, 20, 40, 60, 80] };
export type Spread = keyof typeof MASSES;

const trained = new Map<string, { kp: number; kd: number }>();
export function train(mass: Spread, delay: Spread) {
  const key = `${mass}:${delay}`;
  let found = trained.get(key);
  if (found) return found;
  let best = Infinity;
  found = { kp: 0, kd: 0 };
  for (const kp of KPS) for (const kd of KDS) {
    let sum = 0, n = 0;
    for (const m of MASSES[mass]) for (const d of DELAYS[delay]) { sum += reach(kp, kd, { mass: m, delay: d }).error; n++; }
    if (sum / n < best) { best = sum / n; found = { kp, kd }; }
  }
  trained.set(key, found);
  return found;
}

// --- Sim to real: lesson-code/sim-to-real/_rig.py ---
export interface Rig { delay: number; scale: number; friction: number; lag: number; pull: number }
export const SIM: Rig = { delay: 0, scale: 1, friction: 0, lag: 0, pull: 0 };
export const REAL: Rig = { delay: 20, scale: 0.8, friction: 0.06, lag: 20, pull: 0.02 };
export type Motion = 'quick' | 'slow' | 'new';
const COUNT = (2 * Math.PI) / 4096;

export function command(name: Motion, t: number) {
  if (name === 'quick') return 0.35 * Math.sin(4 * t) + 0.25 * Math.sin(11 * t);
  if (name === 'slow') return 0.6 * Math.sin(t);
  return t % 1 < 0.5 ? 0.45 : -0.45;
}

export function replay(world: Rig, name: Motion, closed = false) {
  let angle = 0, speed = 0, felt = 0, sentNow = 0;
  const sent: number[] = [], angles: number[] = [];
  const late = Math.floor(world.delay / 5), share = DT / (DT + world.lag / 1000);
  for (let i = 0; i < 800; i++) {
    const t = i * DT;
    if (i % 4 === 0) {
      sentNow = command(name, t);
      if (closed) sentNow = 4 * (sentNow - angle) - 0.3 * speed + 0.981 * Math.sin(angle);
    }
    sent.push(sentNow);
    const arrived = i >= late ? sent[i - late]! : 0;
    felt += (world.scale * arrived - felt) * share;
    const drag = 0.05 * speed + world.friction * Math.tanh(speed / 0.1);
    speed += ((felt - drag + world.pull - 0.981 * Math.sin(angle)) / 0.02) * DT;
    angle += speed * DT;
    angles.push(Math.floor(angle / COUNT + 0.5) * COUNT);
  }
  return angles;
}
export const miss = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]!) ** 2, 0) / a.length) * RAD;

// --- Running on board: lesson-code/onnx/_policy.py. The weights are the ones 01_model.py prints. ---
const MEAN = [0.205, 0.108, 0.599], STD = [0.58, 3.469, 0.379];
const W1 = [[1.429, -1.789, 0.293], [-0.397, -0.317, -0.151], [-1.414, -0.162, -0.606], [2.326, 0.158, -0.247], [-0.197, -0.468, -0.739], [-0.274, 0.337, -0.167], [0.67, -0.14, 0.017], [1.082, 0.382, -0.354], [-0.128, 0.378, 1.355], [-0.189, -0.17, 0.702], [-0.621, -0.204, 0.618], [0.406, 0.064, 0.469]];
const B1 = [0.725, 0.666, -0.844, 0.99, 0.473, 0.548, 0.96, -0.214, 0.776, 1.135, -1.193, 1.049];
const W2 = [0.13, -1.613, 1.715, -0.94, 3.603, -1.963, -1.125, 0.409, 2.214, -1.168, -5.351, 4.686];
const B2 = -3.497;

/** real = scale × (q − zero point), per array, as the lesson's 04_quantise.py does it. */
export function quantise(values: number[], bits: number) {
  const low = Math.min(0, ...values), high = Math.max(0, ...values);
  const scale = (high - low) / (2 ** bits - 1), zero = Math.floor(-low / scale + 0.5);
  return values.map((v) => scale * (Math.max(0, Math.min(2 ** bits - 1, Math.floor(v / scale + 0.5) + zero)) - zero));
}

export interface Deploy { swapped: boolean; scaled: boolean; bits: number; network: number }
/** Lateness when the other jobs take 5.5 ms: whole 20 ms ticks overrun. A new action then comes every 20 ms plus this. */
export const lateMs = (network: number) => (Math.ceil((5.5 + network) / 20) - 1) * 20;

export function deploy({ swapped, scaled, bits, network }: Deploy) {
  const flat = bits === 32 ? W1.flat() : quantise(W1.flat(), bits);
  const w2 = bits === 32 ? W2 : quantise(W2, bits);
  const late = lateMs(network) / 5;
  let angle = 0, speed = 0, total = 0, torque = 0;
  const sent: number[] = [], angles: number[] = [];
  for (let i = 0; i < 300; i++) {
    if (i % (late + 4) === 0) {
      let obs = [1 - angle, speed, Math.sin(angle)];
      if (swapped) obs = [obs[1]!, obs[0]!, obs[2]!];
      const x = scaled ? obs.map((v, k) => (v - MEAN[k]!) / STD[k]!) : obs;
      let out = B2;
      for (let h = 0; h < 12; h++) out += w2[h]! * Math.tanh(flat[3 * h]! * x[0]! + flat[3 * h + 1]! * x[1]! + flat[3 * h + 2]! * x[2]! + B1[h]!);
      torque = clamp(out);
    }
    sent.push(torque);
    const push = i >= late ? sent[i - late]! : 0;
    const drag = 0.05 * speed + 0.03 * Math.tanh(speed / 0.1);
    speed += ((push - drag - 0.981 * Math.sin(angle)) / 0.02) * DT;
    angle += speed * DT;
    total += Math.abs(1 - angle);
    angles.push(angle);
  }
  return { error: (total / 300) * RAD, angles };
}

// --- Drawing shared by the labs ---
/** Two traces over time: the first blue, the second orange. Values outside the range are held at its edge. */
export function traces(a: number[], b: number[] | null, names: [string, string], y: [number, number], seconds: number, label: string) {
  const X = (i: number) => 46 + (i / (a.length - 1)) * 500;
  const Y = (v: number) => 200 - ((Math.max(y[0], Math.min(y[1], v)) - y[0]) / (y[1] - y[0])) * 170;
  const d = (s: number[]) => 'M' + s.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L');
  const ticks = [y[0], (y[0] + y[1]) / 2, y[1]].map((v) => `<line class="axis" x1="46" x2="546" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="40" y="${Y(v) + 4}" text-anchor="end">${+v.toFixed(2)}</text>`).join('');
  return `<svg viewBox="0 0 560 226" role="img" aria-label="${label}">${ticks}
    <text class="dim" x="46" y="220">0 s</text><text class="dim" x="546" y="220" text-anchor="end">${seconds} s</text>
    <path class="accent" d="${d(a)}"/><text class="t-accent" x="46" y="16">${names[0]} (blue)</text>
    ${b ? `<path class="second" d="${d(b)}"/><text class="dim" x="300" y="16">${names[1]} (orange)</text>` : ''}</svg>`;
}
