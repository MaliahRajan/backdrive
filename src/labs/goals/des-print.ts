import { printPart, type Part } from '../logic/print';

/** `held` is the walls, top and bottom thickness, infill and mass of the last flat print with a safety factor of 3 or more. */
export interface State extends Part { printed: boolean; held: string }
export const key = ({ walls, skin, infill, mass }: Part) => `${walls}/${skin}/${infill}/${mass}`;
export const tasks = [
  { id: 'break', task: 'Print a bracket and load it until it breaks.' },
  { id: 'lean', task: 'Lying flat, carry 3 kg or more with a safety factor of 3 or more using no more than 12 cm³.' },
  { id: 'both', task: 'Print and load one design flat so that it has a safety factor of 3, then the same design upright so that it breaks.' },
];
export function met(s: State): string[] {
  if (!s.printed) return [];
  const r = printPart(s);
  return [r.safety < 1 && 'break',
    s.orientation === 'flat' && s.mass >= 3 && r.safety >= 3 && r.volume <= 12 + 1e-9 && 'lean',
    s.orientation === 'upright' && r.safety < 1 && s.held === key(s) && 'both'].filter(Boolean) as string[];
}
