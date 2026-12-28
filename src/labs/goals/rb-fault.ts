export interface Found { correct: boolean; tests: number; loose: boolean }

export const tasks = [
  { id: 'found', task: 'Test, then name the broken part.' },
  { id: 'few', task: 'Name it correctly after 1 to 3 tests.' },
  { id: 'loose', task: 'Track down a loose contact: a fault that hides until you wiggle.' },
];
export function met({ correct, tests, loose }: Found): string[] {
  return [correct && tests > 0 && 'found', correct && tests > 0 && tests <= 3 && 'few', correct && loose && 'loose'].filter(Boolean) as string[];
}
