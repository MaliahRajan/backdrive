import { AXES, apart, matVec, qAxis, qMatrix, qMul, turns, type Turns, type V3 } from '../logic/m3-maths';

export const tasks = [
  { id: 'far', task: 'Find two turns whose two orders end 120° or more apart.' },
  { id: 'same', task: 'Find two turns, neither of them 0°, where the order makes no difference.' },
  { id: 'up', task: 'About the fixed axes, finish with the part’s x arrow pointing straight up and its y arrow pointing along the table’s negative x (to the left).' },
  { id: 'own', task: 'About the part’s own axes, reach the pose that “fixed x by 90°, then fixed z by 90°” gives.' },
];
export function met(s: Turns): string[] {
  const t = turns(s);
  const real = s.a1 % 360 !== 0 && s.a2 % 360 !== 0;
  const R = qMatrix(t.q);
  const points = (v: V3, to: V3) => matVec(R, v).every((n, i) => Math.abs(n - to[i]!) < 1e-6);
  const goal = qMul(qAxis(AXES.z, 90), qAxis(AXES.x, 90));
  return [
    t.gap >= 119.9 && 'far',
    real && t.gap < 0.1 && 'same',
    s.frame === 'fixed' && points(AXES.x, [0, 0, 1]) && points(AXES.y, [-1, 0, 0]) && 'up',
    s.frame === 'own' && real && apart(t.q, goal) < 0.1 && 'own',
  ].filter(Boolean) as string[];
}
