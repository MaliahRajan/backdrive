import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { runCpp, type Kind, type Pass } from '../../src/labs/logic/cpp-types';
import { met, tasks } from '../../src/labs/goals/cpp-types';

const out = (file: string) => readFileSync(`lesson-code/cpp-basics/${file}`, 'utf8');

describe('C++ basics lab matches the compiled programs', () => {
  it('gives the same gap for every case the lab can run', () => {
    const rows = out('05_lab.sh.out').trim().split('\n').map((r) => r.split(' '));
    expect(rows).toHaveLength(32);
    for (const [kind, pass, trips, gap] of rows) expect(runCpp({ kind: kind as Kind, pass: pass as Pass, trips: Number(trips) }).gap).toBe(Number(gap));
  });
  it('refuses the const reference, as the compiler does', () => {
    expect(runCpp({ kind: 'int', pass: 'const', trips: 1 }).gap).toBeNull();
    expect(out('04_errors.sh.out')).toContain('read-only reference');
  });
  it('shows the output of the script beside each source file', () => {
    for (const n of ['01_hello', '02_main', '03_refs', '05_lab']) expect(out(`${n}.cpp.out`)).toBe(out(`${n}.sh.out`));
  });
  it('has missions that need action and can all be passed', () => {
    const passed = new Set<string>();
    for (const kind of ['int', 'double'] as const) for (const pass of ['value', 'ref', 'const'] as const) for (let trips = 1; trips <= 8; trips++) {
      expect(met({ kind, pass, trips, ran: false })).toEqual([]);
      met({ kind, pass, trips, ran: true }).forEach((id) => passed.add(id));
    }
    expect([...passed].sort()).toEqual(tasks.map((t) => t.id).sort());
    expect(met({ kind: 'int', pass: 'value', trips: 1, ran: true })).toEqual([]);
  });
});
