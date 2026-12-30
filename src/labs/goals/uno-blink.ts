export interface State { program: string; seen: number; missed: number; unplugged: boolean; still: number; resets: number; recovered: boolean }
export const tasks = [
  { id: 'missed', task: 'With the delay program, press the button and have the press missed.' },
  { id: 'caught', task: 'With the clock program, catch three presses and miss none.' },
  { id: 'frozen', task: 'Unplug the sensor and watch a program with no watchdog stop for two seconds.' },
  { id: 'revived', task: 'With the watchdog program, unplug the sensor until the board resets, plug it back and see the blink return.' },
];
export function met(s: State): string[] {
  return [
    s.program === 'delay' && s.missed > 0 && 'missed',
    s.program === 'millis' && s.seen >= 3 && s.missed === 0 && 'caught',
    s.program === 'stuck' && s.unplugged && s.still >= 2000 && 'frozen',
    s.program === 'watchdog' && s.resets > 0 && !s.unplugged && s.recovered && 'revived',
  ].filter(Boolean) as string[];
}
