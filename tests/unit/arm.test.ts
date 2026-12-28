import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { add, clamped, forward, inverse, length, rotate, scale, stepHand, sub } from '../../src/labs/logic/arm';
import { met as vectors } from '../../src/labs/goals/arm-vectors';
import { met as turned } from '../../src/labs/goals/arm-rotate';
import { met as reach } from '../../src/labs/goals/arm-reach';
import { met as target } from '../../src/labs/goals/arm-target';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const m = (cm: number) => (cm / 100 + 0).toFixed(3);
const at = (p: { x: number; y: number }) => `(${m(p.x)}, ${m(p.y)})`;

describe('running arm lab maths matches the lesson programs', () => {
  it('adds and scales vectors', () => {
    const hand = { x: 17.3, y: 25 }, cup = { x: 9.3, y: 31 };
    expect(out('vectors/01_add.py')).toContain(`halfway there  ${at(add(hand, scale(0.5, sub(cup, hand))))}`);
    expect(out('vectors/01_add.py')).toContain(`wrong order    ${at(add(hand, sub(hand, cup)))}`);
    expect(stepHand({ dx: -8, dy: 6, k: 0.5 })).toEqual({ x: 13, y: 28 });
  });
  it('rotates', () => {
    const p = rotate(30, { x: 10, y: 5 });
    expect(out('rotation-2d/01_axes.py')).toContain(`[${m(p.x)} ${m(p.y)}]`);
    expect(length(sub(rotate(30, p, true), { x: 10, y: 5 }))).toBeCloseTo(0, 9);
  });
  it('does forward kinematics', () => {
    for (const [a, b] of [[30, 60], [45, 45], [90, -90], [-10, 90]] as const) {
      const { hand } = forward(a, b);
      expect(out('forward-kinematics/01_hand.py')).toContain(at(hand));
    }
    for (const t2 of [0, 60, 90, 120, 180]) expect(out('forward-kinematics/02_reach.py')).toContain(`${String(t2).padStart(3)} deg: ${m(length(forward(30, t2).hand))}`);
  });
  it('does inverse kinematics', () => {
    for (const bend of [1, -1] as const) {
      const s = inverse({ x: 17.3, y: 25 }, bend)!;
      expect(out('inverse-geometry/02_both.py')).toMatch(new RegExp(`t1 +${s.t1.toFixed(1)} +t2 +${s.t2.toFixed(1)}`));
      expect(length(sub(forward(s.t1, s.t2).hand, { x: 17.3, y: 25 }))).toBeCloseTo(0, 9);
    }
    expect(inverse({ x: 45, y: 20 }, 1)).toBeNull();
    const far = clamped({ x: 45, y: 20 }, 1);
    expect(length(sub(forward(far.t1, far.t2).hand, { x: 45, y: 20 }))).toBeCloseTo(14.2, 1);
  });
});

describe('arm missions', () => {
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const seen = (ids: Iterable<string>) => [...new Set(ids)].sort();
  it('are reachable with the sliders and not passed at the start', () => {
    expect(vectors({ dx: 0, dy: 0, k: 1 })).toEqual([]);
    expect(seen([{ dx: -8, dy: 6, k: 1 }, { dx: -8, dy: 6, k: 0.5 }, { dx: -4, dy: 3, k: 1 }, { dx: 8, dy: -6, k: 1 }].flatMap(vectors))).toEqual(['cup', 'five', 'half', 'wrong']);
    expect(turned({ angle: 0, bx: 10, by: 0, wrong: false })).toEqual([]);
    expect(seen([{ angle: 53, bx: 10, by: 0, wrong: false }, { angle: 90, bx: 10, by: 0, wrong: true }, { angle: 180, bx: 10, by: 0, wrong: true }].flatMap(turned))).toEqual(['catch', 'hide', 'mark']);
    expect(reach({ t1: 60, t2: 30 })).toEqual([]);
    expect(seen(range(-180, 180).flatMap((t1) => range(-180, 180).flatMap((t2) => reach({ t1, t2 }))))).toEqual(['near', 'other', 'spot', 'strike']);
    expect(target({ x: 25, y: 15, elbow: 'up', clamp: false })).toEqual([]);
    expect(seen(range(0, 45).flatMap((x) => range(-10, 40).flatMap((y) => (['up', 'down'] as const).flatMap((elbow) => [true, false].flatMap((clamp) => target({ x, y, elbow, clamp }))))))).toEqual(['clamp', 'near', 'square', 'table']);
  }, 60_000);
});
