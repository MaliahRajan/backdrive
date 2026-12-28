import { comX, margin, type Feet } from '../logic/dyn-com';

export interface Stand { torso: number; box: number; reach: number; feet: Feet; ran: boolean }

export const tasks = [
  { id: 'one', task: 'With no box, stand on one foot with the centre of mass at least 2 cm inside the edge of the blue support.' },
  { id: 'carry', task: 'Stand on the right foot while holding 1 kg or more at least 20 cm out to the left.' },
  { id: 'topple', task: 'Break it: tip the robot over with both feet on the floor and the torso moved no more than 18 cm.' },
];

export function met(s: Stand): string[] {
  if (!s.ran) return [];
  const m = margin(comX(s.torso, s.box, s.reach), s.feet);
  return [
    s.box === 0 && s.feet !== 'both' && m >= 2 - 1e-9 && 'one',
    s.feet === 'right' && s.box >= 1 && s.reach <= -20 && m >= 0 && 'carry',
    s.feet === 'both' && Math.abs(s.torso) <= 18 && m < 0 && 'topple',
  ].filter(Boolean) as string[];
}
