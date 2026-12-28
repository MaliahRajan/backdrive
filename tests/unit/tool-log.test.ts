import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { logLines, record, thin } from '../../src/labs/logic/tool-log';
import { met, type LogState } from '../../src/labs/goals/tool-log-plot';

const out = (f: string) => readFileSync(`lesson-code/plotting-logs/${f}.out`, 'utf8');
const base: LogState = { run: 'a', every: 1, mark: 0, cause: 'none', level: 'INFO', checked: false };

describe('plotting-logs lab matches the lesson programs', () => {
  it('records the same run A as 01_record.py and 02_read.py', () => {
    const a = record('a');
    for (const line of out('01_record.py').split('\n').filter((l) => /^\d/.test(l))) {
      const [t, reading, speed] = line.split(',').map(Number);
      expect(a[Math.round(t! * 10)]).toEqual({ t, reading, speed });
    }
    expect(out('02_read.py')).toContain(`dropouts at t = [${a.filter((s) => s.reading === 0).map((s) => s.t).join(' ')}]`);
    expect(out('02_read.py')).toContain(`first time stopped: ${a.find((s) => s.speed === 0)!.t}`);
  });
  it('hides both dropouts only for some thinnings', () => {
    const hidden = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => !thin(record('a'), n).some((s) => s.reading === 0));
    expect(hidden).toEqual([5, 8]);
  });
  it('warns where the text says', () => {
    expect(logLines('a').filter((l) => l.level === 'WARNING').map((l) => l.t)).toEqual([1.2, 2.1]);
    expect(logLines('b').filter((l) => l.level === 'WARNING').map((l) => l.t)).toEqual([2.2]);
    expect(logLines('c').filter((l) => l.level === 'WARNING')).toEqual([]);
    expect(record('b')[17]!.reading).toBe(66);
  });
  it('passes missions only after Check, with float marker times', () => {
    expect(met({ ...base, every: 5 })).toEqual([]);
    expect(met({ ...base, checked: true })).toEqual([]);
    expect(met({ ...base, every: 5, checked: true })).toEqual(['hidden']);
    expect(met({ ...base, run: 'b', cause: 'stuck', mark: 1.7000000000000002, checked: true })).toEqual(['stuck']);
    expect(met({ ...base, level: 'WARNING', cause: 'dropout', mark: 1.2000000000000002, checked: true })).toEqual(['first']);
  });
});
