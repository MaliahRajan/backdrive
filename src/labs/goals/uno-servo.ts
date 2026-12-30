export interface State { program: string; knobAt: number; angle: number; stalled: boolean; settled: boolean }
export const tasks = [
  { id: 'centre', task: 'Hold the servo at 90°, within 3°.' },
  { id: 'half', task: 'Find the program in which the knob is high and the servo sits at 0°.' },
  { id: 'wide', task: 'Ask for a pulse beyond what the servo can do, and see it pushed against its stop.' },
];
export function met(s: State): string[] {
  if (!s.settled) return [];
  return [
    s.program === 'angle' && s.knobAt !== 50 && Math.abs(s.angle - 90) <= 3 && 'centre',
    s.program === 'half' && s.knobAt >= 80 && s.angle <= 1 && 'half',
    s.program === 'wide' && s.stalled && 'wide',
  ].filter(Boolean) as string[];
}
