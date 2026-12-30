export interface State { program: string; speed: number; turning: boolean; true: number; position: number }
export const tasks = [
  { id: 'lose', task: 'Make the looking-every-2-ms program lose 20 counts or more.' },
  { id: 'keep', task: 'With interrupts, turn at 500 counts a second or faster and stay within 1 count.' },
  { id: 'back', task: 'With interrupts, turn backwards past the start and keep the count right.' },
];
export function met(s: State): string[] {
  if (s.turning || !s.speed) return [];
  const error = Math.abs(s.true - s.position);
  return [
    s.program === 'poll' && error >= 20 && 'lose',
    s.program === 'irq' && Math.abs(s.speed) >= 500 && error <= 1 && 'keep',
    s.program === 'irq' && s.true < 0 && error <= 1 && 'back',
  ].filter(Boolean) as string[];
}
