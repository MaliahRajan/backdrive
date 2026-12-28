import { learn, route, type Learner } from '../logic/sim-rl';

export const tasks = [
  { id: 'stuck', task: 'With epsilon 0 and gamma 0.9, train for at least 30 episodes and watch it settle for the small reward.' },
  { id: 'far', task: 'With gamma 0.9, make the greedy route end at +10 within 40 episodes.' },
  { id: 'near', task: 'Make it know about +10 and still choose +1: train until Q(2, right) is 0.27 and the greedy route goes left.' },
];
export function met(s: Learner): string[] {
  if (!s.episodes) return [];
  const { q } = learn(s);
  const end = route(q);
  return [
    s.epsilon === 0 && s.gamma === 0.9 && s.episodes >= 30 && end === 0 && 'stuck',
    s.gamma === 0.9 && s.episodes <= 40 && end === 6 && 'far',
    s.gamma === 0.3 && Math.abs(q[2]![1] - 0.27) < 0.005 && end === 0 && 'near',
  ].filter(Boolean) as string[];
}
