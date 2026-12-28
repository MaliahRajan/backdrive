import { margins, pinFit, type Positions } from '../logic/fit';

export interface State { width: number; positions: Positions; built: boolean; drawn: number; printed: boolean; refused: boolean }
export const tasks = [
  { id: 'break', task: 'Rebuild the plate so that a hole breaks out of its edge.' },
  { id: 'stretch', task: 'Rebuild a plate 90 mm or longer with 6 mm of plastic beyond both holes.' },
  { id: 'slide', task: 'Print a hole the pin will not enter, then print one it slides in.' },
];
export function met(s: State): string[] {
  const [left, right] = margins(s.width, s.positions);
  return [s.built && Math.min(left, right) < 0 && 'break',
    s.built && s.width >= 90 && Math.abs(left - 6) < 1e-9 && Math.abs(right - 6) < 1e-9 && 'stretch',
    s.printed && s.refused && pinFit(s.drawn) === 'slides' && 'slide'].filter(Boolean) as string[];
}
