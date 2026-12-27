/** PD control of the joint from the control lessons. Matches lesson-code/derivative (02_kick.py, 03_noise.py, 04_filter.py). */
const INERTIA = 0.02, FRICTION = 0.05, DT = 0.0005;
export const PERIOD = 0.001;
export const COUNT = (2 * Math.PI) / 4096;
export const SIGMA = 0.001;

export interface PdSetup { kp: number; kd: number; tau?: number; on?: 'error' | 'measurement'; limit?: number; seconds: number; target?: number }

export function simulatePd({ kp, kd, tau = 0, on = 'measurement', limit = Infinity, seconds, target = 0.5 }: PdSetup) {
  const every = Math.round(PERIOD / DT);
  const alpha = PERIOD / (tau + PERIOD);
  const trace: { t: number; angle: number }[] = [];
  const asked: number[] = [];
  let angle = 0, speed = 0, torque = 0, rate = 0, lastError = 0, lastAngle = 0;
  for (let step = 0; step < Math.round(seconds / DT); step++) {
    if (step % every === 0) {
      const error = target - angle;
      const raw = on === 'error' ? (error - lastError) / PERIOD : -(angle - lastAngle) / PERIOD;
      rate += alpha * (raw - rate);
      lastError = error;
      lastAngle = angle;
      const request = kp * error + kd * rate;
      torque = Math.max(-limit, Math.min(limit, request));
      asked.push(request);
    }
    speed += ((torque - FRICTION * speed) / INERTIA) * DT;
    angle += speed * DT;
    trace.push({ t: (step + 1) * DT, angle });
  }
  return { trace, asked };
}

export function measures(trace: { t: number; angle: number }[], target = 0.5) {
  let peak = 0, settled = 0;
  for (const p of trace) {
    peak = Math.max(peak, p.angle);
    if (Math.abs(p.angle - target) > 0.02 * target) settled = p.t;
  }
  return { overshoot: (Math.max(0, peak - target) / target) * 100, settled, peak };
}

/** A repeatable Gaussian source (not the same numbers as Python's, only the same statistics). */
function gaussian(seed: number) {
  let s = seed;
  const uniform = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
}

/** RMS of the D torque while the joint is perfectly still and only the sensor moves. */
export function jitter(kd: number, tau = 0, period = PERIOD, seconds = 20) {
  const next = gaussian(1);
  const read = () => Math.round((next() * SIGMA) / COUNT) * COUNT;
  const alpha = period / (tau + period);
  const n = Math.round(seconds / period);
  let last = read(), rate = 0, sum = 0;
  for (let i = 0; i < n; i++) {
    const now = read();
    rate += alpha * ((now - last) / period - rate);
    last = now;
    sum += (kd * rate) ** 2;
  }
  return Math.sqrt(sum / n);
}
