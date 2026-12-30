export interface State { program: string; rate: number; ms: number; torn: number; lost: number }
export const tasks = [
  { id: 'torn', task: 'Catch the unprotected program reading a count that never existed.' },
  { id: 'clean', task: 'Run the protected program for 3 seconds at 10 000 pulses a second or more, with no torn reading.' },
  { id: 'lost', task: 'With the slow handler, lose more than 100 pulses.' },
];
export function met(s: State): string[] {
  return [
    s.program === 'unsafe' && s.torn > 0 && 'torn',
    s.program === 'safe' && s.rate >= 10000 && s.ms >= 3000 && s.torn === 0 && 'clean',
    s.program === 'slow' && s.lost > 100 && 'lost',
  ].filter(Boolean) as string[];
}
