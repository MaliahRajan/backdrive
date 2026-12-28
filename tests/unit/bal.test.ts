import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { capture, HALF_FOOT, KV, KX, move, run, W } from '../../src/labs/logic/bal-lip';
import { speed, survey, type Offsets } from '../../src/labs/logic/bal-gait';
import { report } from '../../src/labs/logic/bal-wbc';
import { met as pendulum } from '../../src/labs/goals/bal-pendulum';
import { met as gait } from '../../src/labs/goals/bal-gait';
import { met as wbc } from '../../src/labs/goals/bal-wbc';

const out = (p: string) => readFileSync(`lesson-code/${p}.out`, 'utf8');

describe('inverted pendulum', () => {
  it('matches the printed numbers', () => {
    expect(out('inverted-pendulum/01_fall.py')).toContain(`= ${W.toFixed(3)} per second`);
    expect((100 * move(0.01, 0, 0, 0.5)[0]).toFixed(1)).toBe('9.8');
    expect((100 * capture(0, 0.3)).toFixed(2)).toBe('5.05');
    expect(out('inverted-pendulum/03_lqr.py')).toContain(`p = ${KX.toFixed(3)} x + ${KV.toFixed(4)} v`);
    expect((HALF_FOOT * W).toFixed(3)).toBe('0.416');
  });
  it('ankles stop small pushes, a step stops a larger one', () => {
    expect(run(0.4, 'ankle', 0).fallen).toBe(false);
    expect(run(0.45, 'ankle', 0).fallen).toBe(true);
    expect(run(0.05, 'none', 0).fallen).toBe(true);
    expect(run(0.6, 'step', 0.17).fallen).toBe(false);
    expect(run(0.6, 'step', 0.05).fallen).toBe(true);
    expect(run(0.6, 'step', 0.3).fallen).toBe(true);
  });
  it('missions need an action', () => {
    expect(pendulum({ push: 0.2, strategy: 'none', step: 0, ran: false })).toEqual([]);
    expect(pendulum({ push: 0.2, strategy: 'none', step: 0, ran: true })).toEqual([]);
    expect(pendulum({ push: 0.35, strategy: 'ankle', step: 0, ran: true })).toEqual(['catch']);
    expect(pendulum({ push: 0.5, strategy: 'ankle', step: 0, ran: true })).toEqual(['over']);
    expect(pendulum({ push: 0.6, strategy: 'step', step: 17, ran: true })).toEqual(['step']);
  });
});

describe('gaits', () => {
  const walk: Offsets = { LH: 0, LF: 0.25, RH: 0.5, RF: 0.75 };
  const round: Offsets = { LF: 0, RF: 0.25, RH: 0.5, LH: 0.75 };
  it('matches the printed margins and speeds', () => {
    const text = out('gaits/02_margin.py');
    for (const d of [0.75, 0.8, 0.9]) expect(text).toContain(`${d.toFixed(2)}        3 ${survey(walk, d).worst.toFixed(2).padStart(14)} cm`);
    expect(text).toContain(survey(round, 0.8).worst.toFixed(2));
    expect(speed(0.8, 1)).toBeCloseTo(10);
  });
  it('missions', () => {
    const start = { duty: 0.6, rf: 0.5, lh: 0.5, rh: 0, period: 1 };
    expect(gait({ ...start, ran: false })).toEqual([]);
    expect(gait({ ...start, ran: true })).toEqual([]);
    expect(gait({ duty: 0.8, rf: 0.5, lh: 0.75, rh: 0.25, period: 1, ran: true })).toEqual(['stable']);
    expect(gait({ duty: 0.8, rf: 0.25, lh: 0.75, rh: 0.5, period: 1, ran: true })).toEqual(['three']);
    expect(gait({ duty: 0.45, rf: 0.5, lh: 0.5, rh: 0, period: 0.4, ran: true })).toEqual(['fly']);
  });
});

describe('whole-body control', () => {
  it('matches the printed results', () => {
    const lines = out('whole-body-control/02_priority.py').split('\n').filter((l) => l.includes('misses'));
    const cases = [[0.25, 0.3], [0.45, 0.2]].flatMap((t) => (['hand', 'weighted', 'priority'] as const).map((m) => report(t as [number, number], m)));
    cases.forEach((c, i) => {
      const [, miss, com] = lines[i]!.match(/by +([\d.]+) cm.*at +(-?[\d.]+) cm/)!;
      expect(c.miss).toBeCloseTo(Number(miss), 1);
      expect(c.com).toBeCloseTo(Number(com), 1);
    });
  });
  it('missions', () => {
    const start = { x: 20, z: 30, method: 'priority' as const, weight: 1 };
    expect(wbc({ ...start, ran: false })).toEqual([]);
    expect(wbc({ ...start, ran: true })).toEqual([]);
    expect(wbc({ ...start, x: 30, ran: true })).toContain('reach');
    expect(wbc({ ...start, method: 'hand', ran: true })).toEqual([]);
    expect(wbc({ ...start, method: 'weighted', ran: true })).toEqual([]);
    expect(wbc({ ...start, x: 50, method: 'weighted', ran: true })).toEqual(['tip']);
    expect(wbc({ ...start, x: 45, method: 'weighted', weight: 0.25, ran: true })).toEqual(['tip']);
    expect(wbc({ ...start, x: 45, ran: true })).toEqual(['short']);
  });
});
