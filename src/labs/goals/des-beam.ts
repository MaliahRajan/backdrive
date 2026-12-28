import { bend, type Beam } from '../logic/beam';

export interface State extends Beam { hung: boolean }
export const tasks = [
  { id: 'break', task: 'Hang a load that breaks a beam.' },
  { id: 'floppy', task: 'Find a beam with a safety factor of 3 or more that still sags more than 5 mm, and load it.' },
  { id: 'stiff', task: 'Carry 0.5 kg or more at 200 mm or longer: sag 1 mm or less, safety factor 3 or more, no more than 25 cm³ of material.' },
];
export function met(s: State): string[] {
  if (!s.hung) return [];
  const r = bend(s);
  return [r.safety < 1 && 'break', r.safety >= 3 && r.sag > 5 && 'floppy',
    s.mass >= 0.5 - 1e-9 && s.length >= 200 && r.sag <= 1 + 1e-9 && r.safety >= 3 && r.volume <= 25 + 1e-9 && 'stiff'].filter(Boolean) as string[];
}
