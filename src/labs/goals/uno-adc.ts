export interface State { program: string; volts: number; loose: boolean; reading: number; shown: number; spread: number }
export const tasks = [
  { id: 'half', task: 'Turn the knob until the converter reads 512, within 10 steps.' },
  { id: 'wander', task: 'Pull the wire loose and see the readings wander by 100 steps or more.' },
  { id: 'bug', task: 'With the whole-number program, set about 2.9 V and see it report 2 V.' },
];
export function met(s: State): string[] {
  return [
    s.program === 'read' && !s.loose && s.reading >= 0 && Math.abs(s.reading - 512) <= 10 && 'half',
    s.loose && s.spread >= 100 && 'wander',
    s.program === 'intmath' && !s.loose && s.volts >= 2.7 && s.volts < 3 && s.shown === 2 && 'bug',
  ].filter(Boolean) as string[];
}
