import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { approach, needed } from '../../src/labs/logic/who-separation';
import { assess, hazards, score } from '../../src/labs/logic/who-risk';
import { reach } from '../../src/labs/logic/who-joins';
import { run, type Mission } from '../../src/labs/logic/who-mission';
import { BUDGET, parts, tickTime } from '../../src/labs/logic/who-tick';
import { met as mission } from '../../src/labs/goals/who-mission';
import { met as separation } from '../../src/labs/goals/who-separation';
import { met as risk } from '../../src/labs/goals/who-risk';
import { met as joins } from '../../src/labs/goals/who-joins';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');

describe('Whole robots lab maths matches the lesson programs', () => {
  it('finds the distance needed to stop', () => {
    for (const [robot, hand, reaction] of [[0.3, 1, 0.1], [0.3, 1.6, 0.1], [0.6, 1.6, 0.1], [0.3, 1.6, 0.5], [0.05, 1.6, 0.1]] as const) {
      expect(out('working-with-people/01_gap.py')).toContain(`${needed({ distance: 0, robot, hand, reaction }).toFixed(3)} m`);
    }
    expect(approach({ distance: 0.3, robot: 0.5, hand: 1, reaction: 0.1 }).safe).toBe(false);
    const late = approach({ distance: 0.475, robot: 0.3, hand: 1, reaction: 0.1 });
    expect(late.safe).toBe(true);
    expect(approach({ distance: 0.45, robot: 0.3, hand: 1, reaction: 0.1 }).speed).toBeGreaterThan(0);
  });
  it('scores the register', () => {
    const before = hazards.map((h) => h.severity * h.likelihood);
    expect(before).toEqual([8, 9, 9, 12, 12, 9]);
    const battery = hazards[3]!;
    expect([score(battery, 'none'), score(battery, 'sign'), score(battery, 'a'), score(battery, 'b')]).toEqual([12, 8, 6, 4]);
    expect(out('risk-standards/02_controls.py')).toMatch(/12[\s\S]*8[\s\S]*6[\s\S]*4/);
    expect([score(hazards[4]!, 'a'), score(hazards[4]!, 'b')]).toEqual([12, 4]);
    expect(assess(['sign', 'sign', 'sign', 'sign', 'sign', 'sign']).high).toBe(6);
  });
  it('joins camera to arm', () => {
    const rows = out('system-integration/01_joins.py').split('\n').slice(1, 9);
    let i = 0;
    for (const units of [false, true]) for (const frame of [false, true]) for (const fresh of [false, true]) {
      const r = reach({ units, frame, fresh, still: false });
      expect(rows[i]).toContain(`${r.target.toFixed(2)} m`);
      expect(rows[i++]!.endsWith('picks up')).toBe(r.ok);
    }
  });
  it('runs the fetching job with the same random numbers', () => {
    const lines: Mission[] = [
      { threshold: 0.5, retries: 0, check: 'any', marker: false }, { threshold: 0.5, retries: 0, check: 'none', marker: false },
      { threshold: 0.5, retries: 3, check: 'any', marker: false }, { threshold: 0.5, retries: 3, check: 'width', marker: false },
      { threshold: 0.8, retries: 3, check: 'width', marker: false }, { threshold: 0.8, retries: 3, check: 'width', marker: true },
    ];
    const printed = out('capstone/01_mission.py').trim().split('\n');
    lines.forEach((s, i) => {
      const { count, seconds } = run(s);
      expect(printed[i]!.replace(/ +/g, ' ')).toContain(`done ${count.done} gave up ${count['gave up']} wrong ${count.wrong} ${seconds.toFixed(1)} s`);
    });
    for (const n of [5, 20, 100, 1000]) expect(out('capstone/02_trials.py')).toContain(`${String(n).padStart(5)} trials: ${(100 * run(lines[5]!, n).count.done / n).toFixed(1).padStart(5)}%`);
  });
  it('adds up the tick', () => {
    expect(parts.reduce((s, p) => s + p.ms, 0)).toBe(7.5);
    for (const policy of [2, 12, 30]) expect(out('microduck/01_tick.py')).toContain(`tick ${tickTime(policy).toFixed(1).padStart(4)} ms of ${BUDGET}`);
  });
  it('passes no mission before the button, and each with a deliberate choice', () => {
    expect(mission({ threshold: 0.5, retries: 0, check: 'any', marker: false, ran: true })).toEqual([]);
    expect(mission({ threshold: 0.5, retries: 0, check: 'none', marker: true, ran: true })).toEqual(['liar']);
    expect(mission({ threshold: 0.9, retries: 1, check: 'width', marker: false, ran: true })).toContain('timid');
    expect(mission({ threshold: 0.5, retries: 2, check: 'width', marker: true, ran: true })).toContain('good');
    expect(separation({ distance: 0.3, robot: 0.5, hand: 1, reaction: 0.1, ran: true })).toEqual([]);
    expect(separation({ distance: 1, robot: 0.5, hand: 1, reaction: 0.1, ran: true })).toContain('fast');
    expect(separation({ distance: 2, robot: 0.5, hand: 1.6, reaction: 0.5, ran: true })).toEqual([]);
    expect(separation({ distance: 1.4, robot: 0.2, hand: 1.6, reaction: 0.5, ran: true })).toContain('late');
    expect(risk({ h0: 'none', h1: 'none', h2: 'none', h3: 'none', h4: 'none', h5: 'none', assessed: true })).toEqual([]);
    expect(risk({ h0: 'b', h1: 'b', h2: 'b', h3: 'b', h4: 'b', h5: 'b', assessed: true })).toEqual(['all']);
    expect(joins({ units: false, frame: false, fresh: false, still: false, ran: true })).toEqual([]);
  });
});
