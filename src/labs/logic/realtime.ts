/** Three repeating jobs on one processor, in whole milliseconds. Matches lesson-code/realtime-loops/02_schedule.py. */
export const PERIODS = [10, 20, 100] as const; // motor, sensor, log: highest priority first
export const NAMES = ['motor', 'sensor', 'log'] as const;
export const HORIZON = 200;

export type Mode = 'finish' | 'priority';
export interface Plan { mode: Mode; motor: number; sensor: number; log: number }

export function schedule({ mode, motor, sensor, log }: Plan) {
  const work = [motor, sensor, log];
  const jobs = PERIODS.flatMap((period, task) =>
    Array.from({ length: HORIZON / period }, (_, k) => ({ task, release: k * period, deadline: (k + 1) * period, left: work[task]!, end: Infinity })));
  const line: number[] = [];
  let current: (typeof jobs)[number] | undefined;
  for (let t = 0; t < HORIZON; t++) {
    if (mode === 'priority' || !current || current.left === 0) {
      current = jobs.filter((j) => j.release <= t && j.left > 0).sort((a, b) => a.task - b.task || a.release - b.release)[0];
    }
    line.push(current ? current.task : -1);
    if (current && --current.left === 0) current.end = t + 1;
  }
  const missed = PERIODS.map((_, task) => jobs.filter((j) => j.task === task && j.end > j.deadline).length);
  return { line, missed };
}
/** Share of the processor the three jobs ask for, as a percentage. */
export const load = ({ motor, sensor, log }: Plan) => motor * 10 + sensor * 5 + log;
