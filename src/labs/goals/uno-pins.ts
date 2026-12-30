export interface State { program: string; down: boolean; presses: number; flickers: number; quiet: number; led: boolean; duty: number; settled: boolean }
export const tasks = [
  { id: 'floating', task: 'Find the program in which the LED flickers with nobody touching the button.' },
  { id: 'fixed', task: 'With the pull-up program, press, let go, and see the LED stay off for over a second.' },
  { id: 'quarter', task: 'Set pin 9 to be on for a quarter of the time, within 3 points.' },
];
export function met(s: State): string[] {
  return [
    s.program === 'floating' && !s.down && s.flickers >= 6 && 'floating',
    s.program === 'pullup' && !s.down && s.presses > 0 && !s.led && s.quiet >= 1200 && 'fixed',
    s.program === 'fade' && s.settled && Math.abs(s.duty - 0.25) <= 0.03 && 'quarter',
  ].filter(Boolean) as string[];
}
