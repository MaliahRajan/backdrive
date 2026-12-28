import { simError, type Sim } from '../logic/basics';

export const tasks = [
  { id: 'wrong', task: 'Make the simulator wrong by more than 10 cm.' },
  { id: 'fine', task: 'Get the error under 1 cm.' },
  { id: 'cheap', task: 'At 0.5 m/s² or more, get under 3 cm with 50 steps or fewer.' },
];
export function met(s: Sim): string[] {
  const err = simError(s);
  return [err > 10 && 'wrong', err < 1 && 'fine', s.acceleration >= 0.5 && s.steps <= 50 && err < 3 && 'cheap'].filter(Boolean) as string[];
}
