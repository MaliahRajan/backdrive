import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AXES, SLANT, apart, apply, between, cross, det, dot, matVec, push, qAxis, qMatrix, qMul, qRpy, turns, type V3 } from '../../src/labs/logic/m3-maths';
import { body, project } from '../../src/labs/logic/m3-draw';
import { met as dots } from '../../src/labs/goals/m3-dot';
import { met as grid } from '../../src/labs/goals/m3-matrix';
import { met as rot } from '../../src/labs/goals/m3-rot3d';
import { met as quat, type Compared } from '../../src/labs/goals/m3-quat';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const close = (a: readonly number[], b: readonly number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 9));

describe('lab maths matches the lesson programs', () => {
  it('multiplies vectors', () => {
    const l1: V3 = [0.173, 0.1, 0], l2: V3 = [0, 0.15, 0];
    expect(out('dot-cross/01_dot.py')).toContain(dot(l1, l2).toFixed(4));
    expect(out('dot-cross/01_dot.py')).toContain(between(l1, l2)!.toFixed(1));
    expect(between(l1, [0, 0, 0])).toBeNull();
    close(cross(AXES.x, AXES.y), [0, 0, 1]);
    expect(out('dot-cross/04_torque.py')).toContain(`+${cross([0.173, 0.25, 0], [-3, 2, 0])[2].toFixed(3)}`);
    expect(push({ fx: -3, fy: 4, d: 20 }).torque).toBeCloseTo(1, 9);
  });
  it('applies matrices', () => {
    expect(out('matrices/01_apply.py')).toContain('[-2  4]');
    expect(apply({ a: 0, b: -1, c: 1, d: 0 }, [4, 2])).toEqual([-2, 4]);
    expect(apply({ a: 1, b: -1, c: 0, d: 1 }, apply(SLANT, [3, 4]))).toEqual([3, 4]);
    expect(det({ a: 2, b: 1, c: 1, d: 1 })).toBe(1);
  });
  it('rotates in 3D', () => {
    const q = qRpy(10, 20, 30);
    const [x, y, z] = matVec(qMatrix(q), [0.1, 0, 0]);
    expect(out('rotation-3d/03_own.py')).toContain(`[ ${x.toFixed(3)}  ${y.toFixed(3)} ${z.toFixed(3)}]`);
    const t = turns({ axis1: 'x', a1: 90, axis2: 'z', a2: 90, frame: 'fixed' });
    expect(out('rotation-3d/02_order.py')).toContain(`${t.gap.toFixed(0)} degrees apart`);
    close(matVec(qMatrix(t.q), AXES.x), [0, 1, 0]);
    close(matVec(qMatrix(t.swapped), AXES.x), [0, 0, 1]);
    // Own axes in the other order is the same as fixed axes.
    expect(apart(turns({ axis1: 'z', a1: 90, axis2: 'x', a2: 90, frame: 'own' }).q, t.q)).toBeCloseTo(0, 6);
  });
  it('makes and multiplies quaternions', () => {
    close(qAxis(AXES.d, 120), [0.5, 0.5, 0.5, 0.5]);
    const x = qAxis(AXES.x, 90), z = qAxis(AXES.z, 90);
    close(qMul(z, x), [0.5, 0.5, 0.5, 0.5]);
    close(qMul(x, z), [0.5, 0.5, -0.5, 0.5]);
    expect(out('quaternions/03_multiply.py')).toContain('z then x: [ 0.5  0.5 -0.5  0.5]');
    close(qMatrix(qRpy(30, 90, 30)).flat(), qMatrix(qRpy(0, 90, 0)).flat());
    expect(apart(qRpy(0, 45, 0), qRpy(30, 45, 30))).toBeGreaterThan(1);
  });
  it('draws', () => {
    close(project([0, 0, 0]), [0, 0]);
    expect(body(qMatrix([1, 0, 0, 0]), 100, 100, 50)).not.toContain('NaN');
  });
});

describe('missions', () => {
  const seen = (ids: string[]) => [...new Set(ids)].sort();
  it('pass only after a deliberate choice', () => {
    expect(dots({ fx: 0, fy: 0, d: 20 })).toEqual([]);
    expect(seen([{ fx: 8, fy: 6, d: 20 }, { fx: -3, fy: 4, d: 20 }, { fx: -6, fy: 8, d: 10 }, { fx: 3, fy: -4, d: 12 }].flatMap(dots))).toEqual(['clock', 'dead', 'most', 'short']);
    expect(grid({ a: 1, b: 0, c: 0, d: 1, shape: 'plain' })).toEqual([]);
    expect(grid({ a: 1, b: 0, c: 0, d: 1, shape: 'slanted' })).toEqual([]);
    expect(seen([grid({ a: 0, b: -1, c: 1, d: 0, shape: 'plain' }), grid({ a: -1, b: 0, c: 0, d: 1, shape: 'plain' }), grid({ a: 1, b: -1, c: 0, d: 1, shape: 'slanted' }), grid({ a: 1, b: 1, c: 1, d: 1, shape: 'plain' })].flat())).toEqual(['flat', 'mirror', 'turn', 'undo']);
    expect(rot({ axis1: 'x', a1: 0, axis2: 'z', a2: 0, frame: 'fixed' })).toEqual([]);
    expect(seen([
      ...rot({ axis1: 'x', a1: 90, axis2: 'y', a2: 90, frame: 'fixed' }),
      ...rot({ axis1: 'z', a1: 30, axis2: 'z', a2: 60, frame: 'fixed' }),
      ...rot({ axis1: 'y', a1: -90, axis2: 'z', a2: 90, frame: 'fixed' }),
      ...rot({ axis1: 'z', a1: 90, axis2: 'x', a2: 90, frame: 'own' }),
    ])).toEqual(['far', 'own', 'same', 'up']);
    const at: Compared = { mode: 'rpy', roll: 0, pitch: 0, yaw: 0, axis: 'z', angle: 0, prev: '' };
    expect(quat(at)).toEqual([]);
    expect(quat({ ...at, prev: 'rpy:0,0,0' })).toEqual([]);
    expect(quat({ ...at, roll: 30, pitch: 90, yaw: 30, prev: 'rpy:0,90,0' })).toEqual(['lock']);
    expect(quat({ ...at, mode: 'axis', angle: -270, prev: 'axis:z,90' })).toEqual(['twin']);
    // One slider dragged end to end flips a single number, which is not enough.
    expect(quat({ ...at, yaw: 180, prev: 'rpy:0,0,-180' })).toEqual([]);
    expect(quat({ ...at, mode: 'axis', angle: 360, prev: 'axis:z,0' })).toEqual([]);
    expect(quat({ ...at, mode: 'axis', axis: 'd', angle: 120 })).toEqual(['third']);
  });
});
