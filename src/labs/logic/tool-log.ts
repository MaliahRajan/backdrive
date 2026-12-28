/** Three recorded drives for the plotting-logs lab. tests/unit/tool-log.test.ts checks run A against lesson-code/plotting-logs/. */
export type Run = 'a' | 'b' | 'c';
export type Level = 'DEBUG' | 'INFO' | 'WARNING';
export type Cause = 'none' | 'dropout' | 'stuck' | 'ok';
export interface Sample { t: number; reading: number; speed: number }
export interface LogLine { t: number; level: Level; text: string }

export const STEPS = 41;
export const CAUSE_OF: Record<Run, Cause> = { a: 'dropout', b: 'stuck', c: 'ok' };

/** Run A drops out twice, run B freezes from step 17, run C is healthy. */
export function record(run: Run): Sample[] {
  const out: Sample[] = [];
  let gap = 100, speed = 20;
  for (let step = 0; step < STEPS; step++) {
    let reading = gap;
    if (run === 'a' && (step === 12 || step === 21)) reading = 0;
    if (run === 'b' && step > 17) reading = out[17]!.reading;
    if (reading > 0 && reading <= 30) speed = 0;
    out.push({ t: step / 10, reading, speed });
    gap = Math.round((gap - speed * 0.1) * 10) / 10;
  }
  return out;
}

/** What the plot draws when only every `every`th sample is kept. */
export const thin = (samples: Sample[], every: number) => samples.filter((_, i) => i % every === 0);

export function logLines(run: Run): LogLine[] {
  const out: LogLine[] = [{ t: 0, level: 'INFO', text: 'run started' }];
  let same = 0, stopped = false;
  record(run).forEach((s, i, all) => {
    out.push({ t: s.t, level: 'DEBUG', text: `reading ${s.reading} cm, command ${s.speed} cm/s` });
    if (s.reading === 0) out.push({ t: s.t, level: 'WARNING', text: 'no echo, reading ignored' });
    same = i && s.speed > 0 && s.reading === all[i - 1]!.reading ? same + 1 : 0;
    if (same === 5) out.push({ t: s.t, level: 'WARNING', text: 'reading unchanged while moving' });
    if (!stopped && s.speed === 0) {
      stopped = true;
      out.push({ t: s.t, level: 'INFO', text: `wall at ${s.reading} cm, stopping` });
    }
  });
  return out;
}

const RANK: Record<Level, number> = { DEBUG: 10, INFO: 20, WARNING: 30 };
export const atLevel = (lines: LogLine[], level: Level) => lines.filter((l) => RANK[l.level] >= RANK[level]);
