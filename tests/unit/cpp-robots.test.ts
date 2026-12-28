import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { runLoop } from '../../src/labs/logic/cpp-timing';
import { met, tasks } from '../../src/labs/goals/cpp-timing';

const out = (file: string) => readFileSync(`lesson-code/cpp-robots/${file}`, 'utf8');

describe('Loop timing lab matches the lesson program', () => {
  it('gives the same totals and gaps', () => {
    const rows = out('04_timing.sh.out').trim().split('\n').map((r) => r.trim().split(/\s+/));
    expect(rows).toHaveLength(16);
    for (const [method, work, slow, , total, , shortest, , longest] of rows) {
      const r = runLoop({ method: method as 'for' | 'until', work: Number(work), slow: slow === '1' });
      expect([r.total, r.shortest, r.longest]).toEqual([Number(total), Number(shortest), Number(longest)]);
    }
  });
  it('shows the output of the script beside each source file', () => {
    for (const n of ['01_fixed', '02_const', '03_overflow', '04_timing', '05_clock']) expect(out(`${n}.cpp.out`)).toBe(out(`${n}.sh.out`));
  });
  it('has missions that need a run and can all be passed', () => {
    const passed = new Set<string>();
    for (const method of ['for', 'until'] as const) for (const slow of [false, true]) for (let work = 0; work <= 30; work++) {
      expect(met({ method, work, slow, ran: false })).toEqual([]);
      met({ method, work, slow, ran: true }).forEach((id) => passed.add(id));
    }
    expect([...passed].sort()).toEqual(tasks.map((t) => t.id).sort());
    expect(met({ method: 'for', work: 0, slow: false, ran: true })).toEqual([]);
  });
});
