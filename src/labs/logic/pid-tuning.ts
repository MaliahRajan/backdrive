/** The upright test joint of the PID tuning lesson. Matches lesson-code/pid-tuning/01_measures.py. */
export const PID_JOINT = { inertia: 0.02, friction: 0.05, hold: 0.981, lag: 0.02, limit: 3, dt: 0.0005 };

export interface PidRun { kp: number; ki?: number; kd?: number; target?: number; seconds?: number; gravity?: boolean; period?: number; load?: number;
  /** Most torque the motor gives, N·m. */
  limit?: number;
  /** Degrees the angle sensor reads above the true angle. `deg` in the trace is what the sensor reports. */
  offset?: number }

export function pidRun({ kp, ki = 0, kd = 0, target = 30, seconds = 8, gravity = true, period = 0.001, load = 1, limit = PID_JOINT.limit, offset = 0 }: PidRun) {
  const { inertia, friction, hold, lag, dt } = PID_JOINT;
  const shift = offset * (Math.PI / 180);
  const goal = target * (Math.PI / 180);
  const every = Math.round(period / dt);
  const trace: { t: number; deg: number; torque: number }[] = [];
  let angle = 0, speed = 0, torque = 0, total = 0, command = 0, last = shift;
  for (let step = 0; step < Math.round(seconds / dt); step++) {
    if (step % every === 0) {
      const read = angle + shift;
      const error = goal - read;
      const rate = (read - last) / period;
      last = read;
      const wanted = kp * error + total + ki * error * period - kd * rate;
      command = Math.max(-limit, Math.min(limit, wanted));
      if (command === wanted || wanted > command !== error > 0) total += ki * error * period;
    }
    torque += ((command - torque) / lag) * dt;
    const weight = gravity ? hold * load * Math.cos(angle) : 0;
    speed += ((torque - friction * speed - weight) / (inertia * load)) * dt;
    angle += speed * dt;
    trace.push({ t: (step + 1) * dt, deg: (angle + shift) * (180 / Math.PI), torque });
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

type Trace = { t: number; deg: number }[];

/** Missions on the tuning bench. */
export const BENCH_MISSIONS = [
  { id: 'target', task: 'Meet the target: overshoot 15% or less, settled within 1 s (0.5 kg).' },
  { id: 'fast', task: 'Fast and clean: settled within 0.4 s with overshoot 5% or less (0.5 kg).' },
  { id: 'robust', task: 'One set of gains for both 0.5 kg and 1.5 kg: settled within 2 s, overshoot 25% or less. Test each weight.' },
];
export function passes(trace: Trace, settle: number, overshoot: number) {
  const m = pidMeasure(trace);
  return !m.swinging && m.settle !== null && m.settle <= settle && m.overshoot <= overshoot && Math.abs(m.gap) <= 0.6;
}

/** P-only control on the flat joint: are the swings dying away, holding or growing? */
export function swing(kp: number) {
  const trace = pidRun({ kp, gravity: false, seconds: 4 });
  const size = (from: number) => {
    const d = trace.filter((p) => p.t > from && p.t <= from + 1).map((p) => p.deg);
    return Math.max(...d) - Math.min(...d);
  };
  const ratio = size(3) / size(1);
  const peaks: number[] = [];
  for (let i = 1; i + 1 < trace.length; i++) if (trace[i]!.deg > trace[i - 1]!.deg && trace[i]!.deg >= trace[i + 1]!.deg) peaks.push(trace[i]!.t);
  const state: 'shrinking' | 'steady' | 'growing' = ratio < 0.93 ? 'shrinking' : ratio > 1.07 ? 'growing' : 'steady';
  return { trace, state, peaks };
}

/** Hidden faults on a joint whose gains (Kp 6, Ki 12, Kd 0.3) are known to be good. */
export const GOOD = { kp: 6, ki: 12, kd: 0.3, seconds: 4 };
export const FAULTS: { id: string; name: string; run: Partial<PidRun>; why: string }[] = [
  { id: 'slow', name: 'The control loop runs too slowly', run: { period: 0.03 }, why: 'With 30 ms between updates the controller always acts on old news, so it rings.' },
  { id: 'heavy', name: 'The load is heavier than the gains were tuned for', run: { load: 3 }, why: 'Three times the weight needs three times the holding torque, which the integral takes a long time to build.' },
  { id: 'weak', name: 'The motor torque limit is set too low', run: { limit: 0.9 }, why: 'Holding the arm level takes 0.981 N·m, more than the 0.9 N·m allowed, so it sags whatever the gains are.' },
  { id: 'offset', name: 'The angle sensor zero is wrong', run: { offset: 8 }, why: 'The controller drives the reading to 30°, so the real arm stops 8° short. The reading starts at 8° although the arm is level.' },
  { id: 'sign', name: 'The D term has the wrong sign', run: { kd: -0.02 }, why: 'Damping that pushes with the motion adds energy on every swing, so the swings grow.' },
];
export const faultRun = (id: string) => pidRun({ ...GOOD, ...FAULTS.find((f) => f.id === id)!.run });
/** What each measurement on the bench would show. */
export function checks(id: string): { id: string; name: string; result: string }[] {
  const run = { ...GOOD, ...FAULTS.find((f) => f.id === id)!.run };
  const trace = pidRun(run);
  return [
    { id: 'loop', name: 'Time the control loop', result: `Each pass of the loop takes ${Math.round((run.period ?? 0.001) * 1000)} ms.` },
    { id: 'load', name: 'Weigh the load', result: `The weight is ${(0.5 * (run.load ?? 1)).toFixed(1)} kg.` },
    { id: 'torque', name: 'Log the motor torque', result: `The largest torque during the run is ${Math.max(...trace.map((p) => Math.abs(p.torque))).toFixed(2)} N·m.` },
    { id: 'angle', name: 'Use a protractor', result: `At the end the sensor reads ${trace.at(-1)!.deg.toFixed(0)}° and the protractor reads ${(trace.at(-1)!.deg - (run.offset ?? 0)).toFixed(0)}°.` },
  ];
}
