import { record, thin, type Cause, type Level, type Run } from '../logic/tool-log';

export const tasks = [
  { id: 'hidden', task: 'Fool yourself: thin run A until neither bad reading is drawn, then press Check.' },
  { id: 'stuck', task: 'Find the run whose sensor froze. Put the marker where the reading first stops changing, name the cause and press Check.' },
  { id: 'first', task: 'For run A, show only warnings, put the marker on the first one, name the cause and press Check.' },
];

export interface LogState { run: Run; every: number; mark: number; cause: Cause; level: Level; checked: boolean }

export function met(s: LogState): string[] {
  if (!s.checked) return [];
  const tenth = Math.round(s.mark * 10);
  return [
    s.run === 'a' && !thin(record('a'), s.every).some((p) => p.reading === 0) && 'hidden',
    s.run === 'b' && s.cause === 'stuck' && (tenth === 17 || tenth === 18) && 'stuck',
    s.run === 'a' && s.level === 'WARNING' && s.cause === 'dropout' && tenth === 12 && 'first',
  ].filter(Boolean) as string[];
}
