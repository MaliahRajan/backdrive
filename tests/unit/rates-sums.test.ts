import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { slope, total } from '../../src/labs/logic/rate';
import * as s from '../../src/labs/goals/rate-slope';
import * as a from '../../src/labs/goals/rate-sum';

const out = (file: string) => readFileSync(`lesson-code/rates-sums/${file}.py.out`, 'utf8');

describe('Rates and sums lab maths matches the lesson programs', () => {
  it('measures speed as the programs do', () => {
    for (const h of [2, 1, 0.5, 0.1, 0.01]) {
      expect(out('02_shrink')).toContain(`h = ${String(h).padEnd(5)} s   average speed ${slope({ t: 2, h, whole: false }).toFixed(3)} cm/s`);
      expect(out('04_noise')).toContain(`h = ${String(h).padEnd(4)} s   ${slope({ t: 2, h, whole: true }).toFixed(1)} cm/s`);
    }
  });
  it('adds up as the program does', () => {
    for (const dt of [1, 0.5, 0.1, 0.01]) {
      expect(out('03_sum')).toContain(`dt = ${String(dt).padEnd(4)} s   start ${total({ dt, rule: 'start', bias: 0 }).toFixed(2)} cm   end ${total({ dt, rule: 'end', bias: 0 }).toFixed(2)} cm`);
    }
    expect(total({ dt: 0.1, rule: 'start', bias: 0.5 })).toBeCloseTo(80, 6);
  });
  it('has missions that need a press and can all be passed', () => {
    const slopes = new Set<string>(), sums = new Set<string>();
    for (let t = 0; t <= 3; t += 0.5) for (const h of [2, 1, 0.5, 0.1, 0.01]) for (const whole of [false, true]) {
      expect(s.met({ t, h, whole, measured: false })).toEqual([]);
      s.met({ t, h, whole, measured: true }).forEach((id) => slopes.add(id));
    }
    for (const dt of [1, 0.5, 0.1, 0.01]) for (const rule of ['start', 'end'] as const) for (let bias = 0; bias <= 2; bias += 0.25) {
      expect(a.met({ dt, rule, bias, added: false })).toEqual([]);
      a.met({ dt, rule, bias, added: true }).forEach((id) => sums.add(id));
    }
    expect([...slopes].sort()).toEqual(s.tasks.map((x) => x.id).sort());
    expect([...sums].sort()).toEqual(a.tasks.map((x) => x.id).sort());
  });
});
