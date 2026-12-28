import { solve, type Setup } from '../logic/see3-marker';

export const tasks = [
  { id: 'good', task: 'With noisy corners, a marker at least 1 m away and tilted 15 degrees or more: predict nothing badly wrong, and be right.' },
  { id: 'scale', task: 'Break it: with perfect corners, make the distance wrong by 8% or more. Predict that first.' },
  { id: 'flip', task: 'Break it again: predict it, then find a picture where the tilt comes out leaning the wrong way.' },
];

export type Guess = 'none' | 'fine' | 'distance' | 'tilt';

export function met(s: Setup & { guess: Guess; taken: boolean }): string[] {
  if (!s.taken || s.guess === 'none') return [];
  const best = solve(s)[0];
  if (!best) return [];
  const off = Math.abs(best.Z - s.z) / s.z, right = s.printed === 100;
  return [
    s.guess === 'fine' && right && s.noise >= 0.3 && Math.abs(s.tilt) >= 15 && s.z >= 1 - 1e-9 && off < 0.02 && Math.abs(best.tilt - s.tilt) <= 5 && 'good',
    s.guess === 'distance' && s.noise === 0 && off >= 0.08 && 'scale',
    s.guess === 'tilt' && right && Math.abs(s.tilt) >= 10 && s.noise > 0 && best.tilt * s.tilt < 0 && 'flip',
  ].filter(Boolean) as string[];
}
