import { mustStop, run, type Call } from '../logic/python-call';

export const tasks = [
  { id: 'wrong', task: 'Break it: put the two arguments in the wrong order so that the call runs without complaint but answers the slider question wrongly.' },
  { id: 'ignored', task: 'Get True although the gap is bigger than the limit on the slider, without swapping anything.' },
  { id: 'none', task: 'Make the caller receive None.' },
];
export function met(s: Call & { called: boolean }): string[] {
  if (!s.called) return [];
  const { received } = run(s);
  return [
    s.style === 'swapped' && received !== null && received !== mustStop(s.gap, s.limit) && 'wrong',
    s.style !== 'swapped' && received === true && s.gap > s.limit && 'ignored',
    received === null && 'none',
  ].filter(Boolean) as string[];
}
