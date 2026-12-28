import { follow, type Setup } from '../logic/dem-tele';

export const tasks = [
  { id: 'tight', task: 'Set up the follower so that it ends within 0.5 cm of the box and is never more than 1 cm from the leader.' },
  { id: 'late', task: 'Find a setup that ends within 0.5 cm of the box although the follower was at least 5 cm behind on the way.' },
  { id: 'wrong', task: 'Find what breaks it: make the hand end more than 10 cm from where the leader did.' },
];
export function met(s: Setup): string[] {
  const { miss, gap } = follow(s);
  return [miss < 0.5 && gap <= 1 && 'tight', miss < 0.5 && gap >= 5 && 'late', miss > 10 && 'wrong'].filter(Boolean) as string[];
}
