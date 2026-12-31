/** Where the shapes of a jointed assembly sit. Pivots are given in the assembled robot's own coordinates. */
import { Matrix4, Vector3 } from 'three';
import type { Joint } from './assemblies';

const AXES = { x: new Vector3(1, 0, 0), y: new Vector3(0, 1, 0), z: new Vector3(0, 0, 1) };

/** One slider can drive several joints, such as the four wheels. */
export const controlOf = (j: Joint) => j.control ?? j.id;
export const controls = (joints: Joint[]) => joints.filter((j, i) => joints.findIndex((k) => controlOf(k) === controlOf(j)) === i);

/** The move from rest for anything hanging from joint `id`: every joint from the root down to it. */
export function jointMatrix(joints: Joint[], values: Record<string, number>, id: string | undefined): Matrix4 {
  const out = new Matrix4();
  for (let j = joints.find((k) => k.id === id); j; j = joints.find((k) => k.id === j!.parent)) {
    const v = values[controlOf(j)] ?? 0;
    const step = new Matrix4();
    if (j.slide) step.makeTranslation(AXES[j.axis].clone().multiplyScalar(v * j.slide));
    else step.makeTranslation(...j.pivot).multiply(new Matrix4().makeRotationAxis(AXES[j.axis], (v * Math.PI) / 180)).multiply(new Matrix4().makeTranslation(-j.pivot[0], -j.pivot[1], -j.pivot[2]));
    out.premultiply(step);
  }
  return out;
}

/** The value of a control `seconds` into "Move by itself". */
export function moving(j: Joint, seconds: number) {
  const { swing = 0, phase = 0, spin = 0, middle = 0 } = j.move ?? {};
  if (spin) return ((((seconds * spin + 180) % 360) + 360) % 360) - 180;
  const value = middle + swing * Math.sin(seconds * 3 + phase);
  return Math.min(j.max, Math.max(j.min, value));
}
