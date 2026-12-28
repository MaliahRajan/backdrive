import { episode, search } from '../logic/sim-rl';

export const tasks = [
  { id: 'hard', task: 'Run an episode that starts at -0.25 rad and stays up for all 200 steps.' },
  { id: 'luck', task: 'Be fooled by luck: with one pair of gains, stay up from 0.05 rad and fall from -0.25 rad.' },
  { id: 'search', task: 'Let random search reach 600, copy its gains to the sliders and run an episode with them.' },
];
/** `ran` lists the starts run with the present gains; `copied` says the gains came from the search. */
export function met(s: { ka: number; kv: number; ran: number[]; tries: number; copied: boolean }): string[] {
  const steps = (lean: number) => episode(s.ka, s.kv, lean).steps;
  const found = search(s.tries);
  return [
    s.ran.includes(-0.25) && steps(-0.25) === 200 && 'hard',
    s.ran.includes(0.05) && s.ran.includes(-0.25) && steps(0.05) === 200 && steps(-0.25) < 200 && 'luck',
    s.copied && s.ran.length > 0 && s.tries > 0 && found.best === 600 && 'search',
  ].filter(Boolean) as string[];
}
