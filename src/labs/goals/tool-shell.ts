import { HOME, session } from '../logic/tool-shell';

export const tasks = [
  { id: 'count', task: 'Go into the logs folder and count the warnings in the second run.' },
  { id: 'run', task: 'Try to run start.sh and be refused, then give yourself permission and run it.' },
  { id: 'lose', task: 'Break it: with one rm command, lose the robot program along with other files.' },
];

export function met(s: { history: string[] }): string[] {
  const { results } = session(s.history);
  const has = (line: string, ok: boolean) => results.findIndex((r) => r.line === line && r.ok === ok);
  const refused = has('./start.sh', false);
  return [
    results.some((r) => r.ok && r.cwd === `${HOME}/robot/logs` && r.line === 'grep WARNING run2.log | wc -l') && 'count',
    refused >= 0 && results.slice(refused).some((r) => r.ok && r.line === './start.sh') && 'run',
    s.history.some((entry, i) => entry === 'rm *' && session(s.history.slice(0, i)).files.includes(`${HOME}/robot/drive.py`) && !session(s.history.slice(0, i + 1)).files.includes(`${HOME}/robot/drive.py`)) && 'lose',
  ].filter(Boolean) as string[];
}
