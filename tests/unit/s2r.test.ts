import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deploy, lateMs, miss, REAL, reach, replay, ROBOT, SIM, train, type Spread } from '../../src/labs/logic/s2r';
import { met as randomise } from '../../src/labs/goals/s2r-randomise';
import { met as match } from '../../src/labs/goals/s2r-replay';
import { met as ship } from '../../src/labs/goals/s2r-deploy';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const pad = (x: number, n: number, d = 1) => x.toFixed(d).padStart(n);

describe('Sim-to-real lab maths matches the lesson programs', () => {
  it('trains on the same worlds', () => {
    const recipes: [string, Spread, Spread][] = [['one world', 'none', 'none'], ['mass only', 'narrow', 'none'], ['mass and delay', 'narrow', 'narrow'], ['far too wide', 'wide', 'wide']];
    for (const [name, mass, delay] of recipes) {
      const { kp, kd } = train(mass, delay);
      const row = `${name.padEnd(15)} ${String(kp).padStart(3)} ${String(kd).padStart(4)} ${pad(reach(kp, kd, { mass: 0.5, delay: 0 }).error, 5)} ${pad(reach(kp, kd, ROBOT).error, 6)}`;
      expect(out('domain-randomisation/02_randomise.py')).toContain(row);
    }
  });
  it('replays the same commands', () => {
    expect(out('sim-to-real/01_replay.py')).toContain(`open loop      miss ${pad(miss(replay(REAL, 'quick'), replay(SIM, 'quick')), 5)}`);
    expect(out('sim-to-real/01_replay.py')).toContain(`with feedback  miss ${pad(miss(replay(REAL, 'quick', true), replay(SIM, 'quick', true)), 5)}`);
    const fits = [['not fitted', SIM], ['fitted on quick', { ...SIM, delay: 40, scale: 0.8, friction: 0.06 }], ['fitted on slow', { ...SIM, delay: 15, scale: 0.85, friction: 0.08 }]] as const;
    for (const [name, world] of fits) {
      const row = (['quick', 'slow', 'new'] as const).map((m) => pad(miss(replay(REAL, m), replay(world, m)), 6, 2)).join(' ');
      expect(out('sim-to-real/03_prove.py')).toContain(`${name.padEnd(18)} ${row}`);
    }
  });
  it('runs the same network', () => {
    const run = { swapped: false, scaled: true, bits: 32, network: 2 };
    const budget = out('onnx/03_budget.py');
    for (const network of [2, 18, 40]) expect(budget).toContain(`network ${String(network).padStart(2)} ms: tick ${(5.5 + network).toFixed(1).padStart(4)} ms, one action every ${20 + lateMs(network)} ms, ${String(lateMs(network)).padStart(2)} ms late, ${pad(deploy({ ...run, network }).error, 5)}`);
    for (const bits of [8, 4]) expect(out('onnx/04_quantise.py')).toMatch(new RegExp(` ${bits} bits:.*${deploy({ ...run, bits }).error.toFixed(1)} degrees`));
    expect(deploy({ ...run, bits: 2 }).error).toBeGreaterThan(90);
    expect(out('onnx/02_contract.py')).toContain(`scaling forgotten:  torque -0.808 N·m, ${pad(deploy({ ...run, scaled: false }).error, 5)}`);
    expect(deploy({ ...run, swapped: true }).error).toBeGreaterThan(90);
  });
  it('passes no mission before a button is pressed', () => {
    expect(randomise({ mass: 'wide', delay: 'wide', searched: false, tried: false })).toEqual([]);
    expect(match({ delay: 40, scale: 0.8, friction: 0.06, runs: [] })).toEqual([]);
    expect(ship({ swapped: false, scaled: true, bits: 8, network: 2, ran: false })).toEqual([]);
  });
  it('can pass every mission', () => {
    const got = new Set<string>();
    for (const mass of ['none', 'narrow', 'wide'] as const) for (const delay of ['none', 'narrow', 'wide'] as const) randomise({ mass, delay, searched: true, tried: true }).forEach((id) => got.add(id));
    expect(got.size).toBe(4);
    expect(match({ delay: 0, scale: 1, friction: 0, runs: ['quick:open', 'quick:closed'] })).toContain('hidden');
    expect(match({ delay: 15, scale: 0.85, friction: 0.08, runs: ['slow:open', 'new:open'] })).toContain('fooled');
    expect(match({ delay: 40, scale: 0.8, friction: 0.06, runs: ['new:open'] })).toContain('match');
    const made = new Set<string>();
    for (const swapped of [true, false]) for (const scaled of [true, false]) for (const bits of [32, 8, 4, 2]) for (const network of [2, 18, 40]) ship({ swapped, scaled, bits, network, ran: true }).forEach((id) => made.add(id));
    expect(made.size).toBe(5);
  });
});
