import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { look, move, replay, START } from '../../src/labs/logic/flt-bayes';
import { met } from '../../src/labs/goals/flt-bayes';

const out = (f: string) => readFileSync(`lesson-code/bayes/${f}.out`, 'utf8').trim().split('\n');

describe('grid filter lab maths', () => {
  it('matches 02_corridor.py row by row', () => {
    let belief: number[] = Array(10).fill(0.1);
    for (const line of out('02_corridor.py').slice(2, -1)) {
      const label = line.slice(0, 10).trim();
      if (label === 'moved') belief = move(belief);
      else belief = look(belief, label === 'door')!;
      expect(belief.map((b) => b.toFixed(2))).toEqual(line.slice(10).trim().split(/\s+/));
    }
    const lab = replay('allows', 'LMLMLMLML');
    expect(lab.place).toBe(START + 4);
    lab.belief.forEach((b, i) => expect(b).toBeCloseTo(belief[i]!, 9));
  });
  it('rules out everything when a perfect model meets a wrong reading', () => {
    expect(look([0, 0, 1, 0, 0, 0, 0, 0, 0, 0], true, 1, 0)).toBeNull();
    expect(out('03_certain.py').join('\n')).toContain('every place ruled out');
  });
  it('has missions that need several presses', () => {
    const lm = 'LM'.repeat(12) + 'L';
    expect(met({ model: 'allows', steps: '' })).toEqual([]);
    for (const s of ['L', 'F', 'M']) for (const model of ['allows', 'certain'] as const) expect(met({ model, steps: s })).toEqual([]);
    expect(met({ model: 'allows', steps: lm })).toContain('find');
    expect(met({ model: 'allows', steps: lm + 'M'.repeat(10) })).toContain('blur');
    expect(met({ model: 'certain', steps: 'LMLMLMLMF' })).toContain('sure');
  });
});
