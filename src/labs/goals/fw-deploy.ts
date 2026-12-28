import { CHANGES, works, type Change, type Ship } from '../logic/deploy';

export interface State extends Ship { change: Change; keep: boolean; last: '' | 'test' | 'deploy' | 'rollback'; rescued: boolean }
export const tasks = [
  { id: 'caught', task: 'Catch a broken change with the tests, before it reaches the robot.' },
  { id: 'escaped', task: 'Run the tests, see them pass, deploy, and still end up with a robot that will not start.' },
  { id: 'back', task: 'Bring a failed robot back to a working program with a rollback.' },
];
export function met(s: State): string[] {
  return [
    s.last === 'test' && s.tested === s.change && !CHANGES[s.change].tests && 'caught',
    s.last === 'deploy' && s.running !== 'old' && s.tested === s.running && CHANGES[s.running].tests && !CHANGES[s.running].starts && 'escaped',
    s.last === 'rollback' && s.rescued && works(s) && 'back',
  ].filter(Boolean) as string[];
}
