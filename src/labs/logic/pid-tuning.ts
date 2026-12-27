/** The upright test joint of the PID tuning lesson. Matches lesson-code/pid-tuning/01_measures.py. */
export const PID_JOINT = { inertia: 0.02, friction: 0.05, hold: 0.981, lag: 0.02, limit: 3, dt: 0.0005 };

export interface PidRun { kp: number; ki?: number; kd?: number; target?: number; seconds?: number; gravity?: boolean; period?: number; load?: number }

export function pidRun({ kp, ki = 0, kd = 0, target = 30, seconds = 8, gravity = true, period = 0.001, load = 1 }: PidRun) {
  const { inertia, friction, hold, lag, limit, dt } = PID_JOINT;
  const goal = target * (Math.PI / 180);
  const every = Math.round(period / dt);
  const trace: { t: number; deg: number }[] = [];
  let angle = 0, speed = 0, torque = 0, total = 0, command = 0, last = 0;
  for (let step = 0; step < Math.round(seconds / dt); step++) {
    if (step % every === 0) {
      const error = goal - angle;
      const rate = (angle - last) / period;
      last = angle;
      const wanted = kp * error + total + ki * error * period - kd * rate;
      command = Math.max(-limit, Math.min(limit, wanted));
      if (command === wanted || wanted > command !== error > 0) total += ki * error * period;
    }
    torque += ((command - torque) / lag) * dt;
    const weight = gravity ? hold * load * Math.cos(angle) : 0;
    speed += ((torque - friction * speed - weight) / (inertia * load)) * dt;
    angle += speed * dt;
    trace.push({ t: (step + 1) * dt, deg: angle * (180 / Math.PI) });
  }
  return trace;
}

/** Rise time (10% to 90%), overshoot (%), settling time (2% band), final error, and whether it is still swinging. */
export function pidMeasure(trace: { t: number; deg: number }[], target = 30) {
  const t10 = trace.find((p) => p.deg >= 0.1 * target)?.t;
  const t90 = trace.find((p) => p.deg >= 0.9 * target)?.t;
  const end = trace.at(-1)!;
  let peak = -Infinity, lastOutside = 0, low = Infinity, high = -Infinity;
  for (const p of trace) {
    peak = Math.max(peak, p.deg);
    if (Math.abs(p.deg - target) > 0.02 * target) lastOutside = p.t;
    if (p.t > end.t - 1) { low = Math.min(low, p.deg); high = Math.max(high, p.deg); }
  }
  return {
    rise: t10 === undefined || t90 === undefined ? null : t90 - t10,
    overshoot: Math.max(0, ((peak - target) / target) * 100),
    settle: lastOutside > end.t - 0.5 ? null : lastOutside,
    gap: target - end.deg,
    swinging: high - low > 2,
  };
}

export function pidReport(name: string, trace: { t: number; deg: number }[], target = 30) {
  const m = pidMeasure(trace, target);
  if (m.swinging) return `${name}: still swinging after ${trace.at(-1)!.t.toFixed(0)} s`;
  const s = (v: number | null) => (v === null ? 'never' : `${v.toFixed(2)} s`);
  const gap = Math.abs(m.gap) < 0.05 ? 0 : m.gap;
  return `${name}: rise ${s(m.rise)}, overshoot ${m.overshoot.toFixed(0)}%, settle ${s(m.settle)}, error ${gap.toFixed(1)} deg`;
}
