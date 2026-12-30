export interface State { print: string; fast: boolean; ticks: number; worst: number }
export const tasks = [
  { id: 'late', task: 'Make one tick of the 10 ms loop take 20 ms or more.' },
  { id: 'short', task: 'Print on every tick and still keep 100 ticks within 12 ms.' },
  { id: 'fast', task: 'Keep the long line, and get 100 ticks within 12 ms.' },
];
export function met(s: State): string[] {
  const onTime = s.ticks >= 100 && s.worst <= 12;
  return [
    s.worst >= 20 && 'late',
    s.print === 'short' && onTime && 'short',
    s.print === 'long' && onTime && 'fast',
  ].filter(Boolean) as string[];
}
