import { ten, type Grasps } from '../logic/rl-gradient';

export const tasks = [
  { id: 'learn', task: 'With no extra points, get all ten learners over 90% sure of the best grasp.' },
  { id: 'lock', task: 'Find what breaks it: leave at least five learners over 90% sure of a worse grasp.' },
  { id: 'rescue', task: 'With 4 extra points on every try, get all ten learners onto the best grasp.' },
];
export function met(s: Grasps & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { good, bad } = ten(s);
  return [s.extra === 0 && good === 10 && 'learn', bad >= 5 && 'lock', s.extra === 4 && good === 10 && 'rescue'].filter(Boolean) as string[];
}
