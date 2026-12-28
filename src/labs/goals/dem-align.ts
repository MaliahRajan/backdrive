import { worstError, type Pairing } from '../logic/dem-align';

export const tasks = [
  { id: 'tight', task: 'Keep the worst pairing error under 0.6 degrees with a camera delay of 100 ms or more.' },
  { id: 'cheap', task: 'With only 20 joint readings a second and a delayed camera, get the worst error under 0.1 degrees.' },
  { id: 'break', task: 'Find settings that pair some picture with an angle more than 10 degrees wrong.' },
];
export function met(s: Pairing): string[] {
  const e = worstError(s);
  return [s.delayMs >= 100 && e < 0.6 && 'tight', s.delayMs >= 100 && s.jointHz === 20 && e < 0.1 && 'cheap', e > 10 && 'break'].filter(Boolean) as string[];
}
