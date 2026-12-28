import { assess } from '../logic/who-risk';

export const tasks = [
  { id: 'signs', task: 'Put a warning sign on every hazard, assess, and see how many stay above 4.' },
  { id: 'lost', task: 'Find the wrong kind of success: get every score to 4 or less by taking at least one job away.' },
  { id: 'all', task: 'Get every score to 4 or less and keep the robot able to do its job.' },
];
export interface Choice { h0: string; h1: string; h2: string; h3: string; h4: string; h5: string; assessed: boolean }
export function met(s: Choice): string[] {
  if (!s.assessed) return [];
  const chosen = [s.h0, s.h1, s.h2, s.h3, s.h4, s.h5];
  const { high, lost } = assess(chosen);
  return [chosen.every((c) => c === 'sign') && 'signs', high === 0 && lost && 'lost', high === 0 && !lost && 'all'].filter(Boolean) as string[];
}
