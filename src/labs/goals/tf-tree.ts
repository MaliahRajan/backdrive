import { joins } from '../logic/transforms';

export interface Built { chain: string[]; computed: boolean }
const ends = (chain: string[]) => [chain[0]?.split('.')[0], chain.at(-1)?.split('.')[1]];
export const tasks = [
  { id: 'cup', task: 'Build and multiply a chain that joins up and gives the cup as seen from fore.' },
  { id: 'broken', task: 'Multiply a chain that starts at fore and ends at cup but has names that do not match.' },
  { id: 'detour', task: 'Give the same right answer by a longer route: a joined chain of six or more matrices.' },
];
export function met({ chain, computed }: Built): string[] {
  if (!computed) return [];
  const [a, b] = ends(chain);
  const wanted = a === 'fore' && b === 'cup';
  return [
    wanted && joins(chain) && 'cup',
    wanted && !joins(chain) && 'broken',
    wanted && joins(chain) && chain.length >= 6 && 'detour',
  ].filter(Boolean) as string[];
}
