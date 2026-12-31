import { expect, it } from 'vitest';
import { Vector3 } from 'three';
import type { Joint } from '../../src/labs/logic/assemblies';
import { controls, jointMatrix, moving } from '../../src/labs/logic/rig';
import { dog, sixAxis } from '../../src/labs/logic/workbench-robots';

const at = (joints: Joint[], values: Record<string, number>, id: string, p: [number, number, number]) =>
  new Vector3(...p).applyMatrix4(jointMatrix(joints, values, id)).toArray().map((v) => Math.round(v * 100) / 100 + 0);
const two: Joint[] = [
  { id: 'a', label: 'a', axis: 'z', pivot: [0, 0, 0], min: -90, max: 90 },
  { id: 'b', label: 'b', axis: 'z', pivot: [2, 0, 0], min: -90, max: 90, parent: 'a' },
];

it('turns a chain from its root: the far link rides on the near one', () => {
  expect(at(two, {}, 'b', [3, 0, 0])).toEqual([3, 0, 0]);
  expect(at(two, { b: 90 }, 'b', [3, 0, 0])).toEqual([2, 1, 0]);
  expect(at(two, { a: 90 }, 'b', [3, 0, 0])).toEqual([0, 3, 0]);
  expect(at(two, { a: 90, b: 90 }, 'b', [3, 0, 0])).toEqual([-1, 2, 0]);
});
it('leaves the base of the arm where it is', () => {
  expect(at(sixAxis.joints!, { j2: 40 }, 'j1', [0, 0.45, 0])).toEqual([0, 0.45, 0]);
});
it('keeps moving joints inside their limits', () => {
  for (const j of controls(dog.joints!)) for (let t = 0; t < 10; t += 0.1) {
    expect(moving(j, t)).toBeGreaterThanOrEqual(j.min);
    expect(moving(j, t)).toBeLessThanOrEqual(j.max);
  }
});
