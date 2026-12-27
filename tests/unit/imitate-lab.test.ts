import { describe, expect, it } from 'vitest';
import { resample, rollout, samples, type Pt } from '../../src/labs/logic/imitate';

const start = { x: 70, y: 290 }, goal = { x: 570, y: 80 };
const demo = (from: Pt, lift: number) => resample(Array.from({ length: 61 }, (_, i) => {
  const t = i / 60;
  return { x: from.x + (goal.x - from.x) * t, y: from.y + (goal.y - from.y) * t - Math.sin(Math.PI * t) * lift };
}), 8);
const off = { x: start.x + 90, y: start.y + 40 };
const miss = (path: Pt[]) => Math.min(...path.map((p) => Math.hypot(p.x - goal.x, p.y - goal.y)));
const onCanvas = (path: Pt[]) => path.every((p) => p.x >= 0 && p.x <= 640 && p.y >= 0 && p.y <= 360);

describe('the imitation lab does what the lesson says', () => {
  const demos = [demo(start, 40), demo(start, 70)];
  it('reaches the goal from the start and stops there', () => {
    const path = rollout(samples(demos), start, 110, goal);
    expect(miss(path)).toBeLessThan(26);
    expect(onCanvas(path)).toBe(true);
  });
  it('stays off course and misses when started off course', () => {
    const path = rollout(samples(demos), off, 110, goal);
    expect(miss(path)).toBeGreaterThan(26);
    expect(onCanvas(path)).toBe(true);
  });
  it('recovers once shown a demonstration from there', () => {
    expect(miss(rollout(samples([...demos, demo(off, 40)]), off, 110, goal))).toBeLessThan(26);
  });
});
