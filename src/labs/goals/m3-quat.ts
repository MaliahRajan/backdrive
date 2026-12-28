import { AXES, decode, matVec, qDot, qMatrix, qPose, type Pose } from '../logic/m3-maths';

export type Compared = Pose & { prev: string };
export const tasks = [
  { id: 'lock', task: 'Get stuck: with roll, pitch and yaw, turn the part twice with a different roll and a different yaw and land in the same pose.' },
  { id: 'twin', task: 'Turn the part twice so that the pose matches but every non-zero quaternion number flips sign, with at least two of them non-zero.' },
  { id: 'third', task: 'Turn about the corner-to-corner axis (1, 1, 1) so that the part’s x arrow lands along the table’s y.' },
];
export function met(s: Compared): string[] {
  const q = qPose(s), before = decode(s.prev);
  const moved = (a: number, b: number) => (a - b) % 360 !== 0;
  const x = matVec(qMatrix(q), AXES.x);
  const third = s.mode === 'axis' && s.axis === 'd' && Math.abs(x[1] - 1) < 1e-6;
  const d = before ? qDot(q, qPose(before)) : 0;
  return [
    before && s.mode === 'rpy' && before.mode === 'rpy' && moved(s.roll, before.roll) && moved(s.yaw, before.yaw) && Math.abs(d) > 1 - 1e-9 && 'lock',
    before && d < -1 + 1e-9 && q.filter((v) => Math.abs(v) > 1e-6).length >= 2 && 'twin',
    third && 'third',
  ].filter(Boolean) as string[];
}
