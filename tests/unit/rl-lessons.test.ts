import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ten } from '../../src/labs/logic/rl-gradient';
import { trueScore, update } from '../../src/labs/logic/rl-clip';
import { episode, optimise, type Design } from '../../src/labs/logic/rl-reward';
import { foot, referenceFoot, score, solve, type Follow } from '../../src/labs/logic/rl-imitate';
import * as gradient from '../../src/labs/goals/rl-gradient';
import * as clip from '../../src/labs/goals/rl-clip';
import * as reward from '../../src/labs/goals/rl-reward';
import * as imitate from '../../src/labs/goals/rl-imitate';

const rows = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8').trim().split('\n');

/** Every mission is closed at the start and before the button, and reachable with the lab's own choices. */
function missionsWork<S extends { ran: boolean }>(lab: { tasks: { id: string }[]; met: (s: S) => string[] }, start: S, grid: Record<string, unknown[]>) {
  expect(lab.met(start)).toEqual([]);
  expect(lab.met({ ...start, ran: true })).toEqual([]);
  const left = new Set(lab.tasks.map((t) => t.id));
  const search = (keys: string[], state: Record<string, unknown>) => {
    if (!left.size) return;
    const [key, ...rest] = keys;
    if (!key) { for (const id of lab.met(state as S)) left.delete(id); return; }
    for (const value of grid[key]!) search(rest, { ...state, [key]: value });
  };
  search(Object.keys(grid), { ran: true });
  expect([...left]).toEqual([]);
}

describe('reinforcement learning lab maths matches the lesson programs', () => {
  it('learns the grasps', () => {
    for (const row of rows('policy-gradients/03_grasps.py').slice(1)) {
      const [step, base, extra, tries, good, bad] = row.trim().split(/\s+/);
      const got = ten({ step: Number(step), baseline: base === 'yes', extra: Number(extra), tries: Number(tries) });
      expect([got.good, got.bad]).toEqual([Number(good), Number(bad)]);
    }
  });
  it('reuses a batch', () => {
    const out = rows('ppo/02_reuse.py');
    expect(out[0]).toContain(trueScore(0, 1).toFixed(2));
    for (const row of out.slice(2)) {
      const [passes, c, ...scores] = row.trim().split(/\s+/);
      scores.forEach((s, i) => expect(update({ clip: Number(c) || 0, passes: Number(passes), rate: 0.3, seed: i + 1 }).score.toFixed(2)).toBe(s));
    }
  });
  it('optimises the rewards', () => {
    const designs: [Design['progress'], number, number, number, number, number][] = [
      ['closer', 0, 0, 0.1, 0, 0], ['closer', 1, 0, 0.1, 0, 0], ['forward', 5, 0, 0.1, 0, 0], ['closer', 1, 0, 0.1, -1, 0], ['closer', 1, 1, 0.1, -1, 10]];
    const out = rows('walking/01_optimise.py');
    designs.forEach(([progress, weight, atGoal, effort, living, fall], i) => {
      const d = { progress, weight, atGoal, effort, living, fall };
      const { winners } = optimise(d);
      expect(winners).toHaveLength(1);
      expect(out[i]).toContain(`best: ${winners[0]!.padEnd(18)} return ${episode(winners[0]!, d).total.toFixed(1).padStart(6)}`);
    });
  });
  it('scores the followers', () => {
    for (const row of rows('motion-imitation/01_reference.py').slice(1)) {
      const [p, x, y, hip, knee] = row.trim().split(/\s+/).map(Number) as [number, number, number, number, number];
      const want = referenceFoot(p);
      expect(want[0]).toBeCloseTo(x, 3);
      expect(want[1]).toBeCloseTo(y, 3);
      const q = solve(want);
      expect((q[0] * 180) / Math.PI).toBeCloseTo(hip, 1);
      expect((q[1] * 180) / Math.PI).toBeCloseTo(knee, 1);
      expect(Math.hypot(foot(q)[0] - want[0], foot(q)[1] - want[1])).toBeLessThan(1e-9);
    }
    const followers: [Follow['method'], number, number, number][] = [['angles', 0.2, 2, 40], ['angles', 0.26, 2, 40], ['angles', 0.26, 2, 1000], ['foot', 0.26, 2, 40], ['still', 0.2, 2, 40], ['still', 0.2, 20, 1000]];
    rows('motion-imitation/02_reward.py').slice(1).forEach((row, i) => {
      const [method, shin, kAngle, kFoot] = followers[i]!;
      const r = score({ method, shin, lag: 0, kAngle, kFoot });
      expect(row.trim().split(/\s+/).slice(-5, -1)).toEqual([r.angles.toFixed(2), r.feet.toFixed(2), r.total.toFixed(2), r.worst.toFixed(1)]);
    });
  });
});

describe('reinforcement learning missions', () => {
  it('rl-gradient', () => missionsWork(gradient, { step: 0.05, baseline: false, extra: 0, tries: 100, ran: false }, { step: [0.05, 0.2, 1, 4], baseline: [false, true], extra: [-1, 0, 4], tries: [100, 500] }), 60_000);
  it('rl-clip', () => missionsWork(clip, { clip: 0, passes: 1, rate: 0.03, seed: 1, ran: false }, { clip: [0, 0.1, 0.2, 0.5], passes: [1, 10, 40, 160], rate: [0.03, 0.1, 0.3], seed: [1, 2, 3, 4, 5] }), 60_000);
  it('rl-reward', () => missionsWork(reward, { progress: 'closer', weight: 0, atGoal: 0, effort: 0.1, living: 0, fall: 0, ran: false } as Design & { ran: boolean }, { progress: ['closer', 'forward'], weight: [0, 1, 5], atGoal: [0, 0.2, 1], effort: [0, 0.1, 1], living: [-1, -0.2, 0, 0.2], fall: [0, 10] }), 60_000);
  it('rl-imitate', () => missionsWork(imitate, { method: 'angles', shin: 0.2, lag: 0.05, kAngle: 10, kFoot: 400, ran: false } as Follow & { ran: boolean }, { method: ['angles', 'foot', 'still'], shin: [0.15, 0.2, 0.26], lag: [0, 0.05, 0.2], kAngle: [2, 10, 20], kFoot: [40, 400, 1000] }), 60_000);
});
