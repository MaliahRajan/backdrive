import type { Shell } from '../logic/ros';

export const tasks = [
  { id: 'missing', task: 'Build the package, then get ROS to say it cannot find it.' },
  { id: 'both', task: 'Have /distance and /driver running at the same time.' },
  { id: 'twin', task: 'Break the graph: get two nodes with exactly the same name.' },
];
export function met(s: Pick<Shell, 'built' | 'last' | 'nodes'>): string[] {
  const twins = new Set(s.nodes).size < s.nodes.length;
  return [s.built && s.last === 'no-package' && 'missing', s.nodes.includes('/distance') && s.nodes.includes('/driver') && !twins && 'both', twins && 'twin'].filter(Boolean) as string[];
}
