import { LIMIT, runCpp, type Cpp } from '../logic/cpp-types';

export const tasks = [
  { id: 'refuse', task: 'Write a program that the compiler refuses to build.' },
  { id: 'silent', task: 'Build a program that runs without complaint, calls the function at least 3 times and leaves the gap at 100 cm.' },
  { id: 'cut', task: 'Using int, make the gap end below the 30 cm limit.' },
  { id: 'exact', task: 'Make the gap end at exactly 30 cm.' },
];
export function met(s: Cpp & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { gap } = runCpp(s);
  if (gap === null) return ['refuse'];
  return [s.pass === 'value' && s.trips >= 3 && 'silent', s.kind === 'int' && gap < LIMIT && 'cut', gap === LIMIT && 'exact'].filter(Boolean) as string[];
}
