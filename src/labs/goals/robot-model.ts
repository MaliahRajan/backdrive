import { solve, type Leg } from '../logic/leg';

export const tasks = [
  { id: 'reach', task: 'Put the foot 0.10 m or more in front of the hip.' },
  { id: 'crouch', task: 'Put the foot under the hip with the knee bent 60° or more.' },
  { id: 'limit', task: 'Find what breaks it: command a knee angle the joint refuses.' },
];
export function met(leg: Leg): string[] {
  const s = solve(leg);
  return [s.foot.x >= 0.1 && 'reach', Math.abs(s.foot.x) < 0.005 && s.kneeAngle >= 60 && 'crouch', s.kneeAngle !== leg.knee && 'limit'].filter(Boolean) as string[];
}
