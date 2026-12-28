import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { batchRate, drop, episode, fits, learn, route, search, STARTS } from '../../src/labs/logic/sim-rl';
import * as agent from '../../src/labs/goals/sim-agent';
import * as batch from '../../src/labs/goals/sim-batch';
import * as bounce from '../../src/labs/goals/sim-bounce';
import * as qtable from '../../src/labs/goals/sim-qtable';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');

describe('simulation and learning lab maths matches the lesson programs', () => {
  it('drops the box on a spring floor', () => {
    for (const [k, ratio, dtMs] of [[500, 0.5, 1], [5000, 0.5, 1], [5000, 1, 1], [5000, 0, 1], [20000, 0, 1], [20000, 0, 10]] as const) {
      const r = drop({ k, ratio, dtMs });
      expect(out('sim-contacts/01_spring.py')).toContain(`${String(k).padStart(6)} N/m   ${ratio.toFixed(1)}   ${dtMs.toFixed(1).padStart(4)} ms  ${r.deepest.toFixed(1).padStart(7)} mm  ${r.rebound.toFixed(1).padStart(7)} mm`);
    }
  });
  it('times the pretend computer', () => {
    for (const w of [1, 8, 64, 512, 4096]) {
      const row = [batchRate(w, 'cpu', false).toFixed(0).padStart(8), batchRate(w, 'gpu', false).toFixed(0).padStart(8), batchRate(w, 'gpu', true).toFixed(0).padStart(10)].join(' ');
      expect(out('gpu-simulation/04_pretend.py')).toContain(`${String(w).padStart(6)} ${row}`);
    }
    expect([fits(4096, 'gpu'), fits(16384, 'gpu'), fits(16384, 'cpu')]).toEqual([true, false, true]);
  });
  it('balances the stick and searches', () => {
    const text = out('rl-loop/03_search.py');
    const last = search(30);
    for (const lean of STARTS) expect(text).toContain(`from ${lean.toFixed(2).padStart(5)} rad: ${episode(last.ka, last.kv, lean).steps} steps`);
    for (const n of [3, 7, 9, 11]) {
      const s = search(n);
      expect(text).toContain(`try ${String(n).padStart(2)}: ka ${s.ka.toFixed(2).padStart(5)} kv ${s.kv.toFixed(2).padStart(5)}  score ${s.best} of 600`);
    }
    expect([search(10).best, search(11).best]).toEqual([143, 600]);
    expect(STARTS.map((l) => episode(1, 2, l).steps)).toEqual([200, 118, 66]);
  });
  it('fills the Q-table', () => {
    for (const epsilon of [0, 0.1, 0.5, 1]) for (const episodes of [20, 100]) {
      const { q, found } = learn({ epsilon, alpha: 0.5, gamma: 0.9, episodes });
      expect(out('value-functions/02_qlearn.py')).toContain(`${epsilon.toFixed(1).padStart(5)}    ${String(episodes).padStart(5)}    ${String(found).padStart(8)}            ${q[2]![0].toFixed(2).padStart(6)}     ${q[2]![1].toFixed(2).padStart(6)}`);
    }
    expect(route(learn({ epsilon: 1, alpha: 0.5, gamma: 0.9, episodes: 20 }).q)).toBe(6);
  });
});

describe('missions', () => {
  it('none pass at the start and each can be reached', () => {
    expect(bounce.met({ k: 2000, ratio: 0.2, dtMs: 1, dropped: true })).toEqual([]);
    expect(bounce.met({ k: 5000, ratio: 1, dtMs: 1, dropped: true })).toContain('calm');
    expect(bounce.met({ k: 20000, ratio: 0, dtMs: 1, dropped: true })).toContain('lively');
    expect(bounce.met({ k: 20000, ratio: 0, dtMs: 5, dropped: true })).toContain('broke');
    expect(bounce.met({ k: 20000, ratio: 0, dtMs: 20, dropped: true })).not.toContain('broke');
    expect(batch.met({ log: ['1:cpu:stay'] })).toEqual([]);
    expect(batch.met({ log: ['1:cpu:stay', '1:gpu:stay', '4096:gpu:stay', '4096:gpu:copy', '16384:gpu:stay'] })).toEqual(['one', 'fast', 'copy', 'full']);
    expect(agent.met({ ka: 0, kv: 0, ran: [0.05, -0.25], tries: 0, copied: false })).toEqual([]);
    expect(agent.met({ ka: 5, kv: 1, ran: [-0.25], tries: 0, copied: false })).toEqual(['hard']);
    expect(agent.met({ ka: 1, kv: 2, ran: [0.05, -0.25], tries: 0, copied: false })).toEqual(['luck']);
    const s = search(11);
    expect(agent.met({ ka: s.ka, kv: s.kv, ran: [0.05], tries: 11, copied: true })).toContain('search');
    expect(qtable.met({ epsilon: 0.1, alpha: 0.5, gamma: 0.9, episodes: 40 })).toEqual([]);
    expect(qtable.met({ epsilon: 0, alpha: 0.5, gamma: 0.9, episodes: 30 })).toEqual(['stuck']);
    expect(qtable.met({ epsilon: 1, alpha: 0.5, gamma: 0.9, episodes: 20 })).toEqual(['far']);
    expect(qtable.met({ epsilon: 1, alpha: 0.5, gamma: 0.3, episodes: 50 })).toEqual(['near']);
  });
});
