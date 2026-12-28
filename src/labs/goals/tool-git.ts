import { repo, type Action } from '../logic/tool-git';

export const tasks = [
  { id: 'lose', task: 'Break it: lose an edit so that Git cannot bring it back.' },
  { id: 'undo', task: 'Commit a speed of 90, then undo it while keeping it in the history.' },
  { id: 'merge', task: 'Commit a change on a branch, then bring it into main.' },
];

export function met(s: { history: Action[] }): string[] {
  const { commits, merged, lost } = repo(s.history);
  return [
    lost && 'lose',
    commits.some((c) => c.revert && commits[c.parents[0]!]!.speed === 90 && c.speed !== 90) && 'undo',
    merged && 'merge',
  ].filter(Boolean) as string[];
}
