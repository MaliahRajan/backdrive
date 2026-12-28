import { reach, ROBOT, train, type Spread } from '../logic/s2r';

export const tasks = [
  { id: 'fooled', task: 'Search in one perfect world, then watch the stand-in robot miss by more than 10°.' },
  { id: 'wrong', task: 'Randomise the mass and still fail on the stand-in robot. Which fault did you leave out?' },
  { id: 'survive', task: 'Find training worlds whose gains keep the stand-in robot within 8.5°.' },
  { id: 'cost', task: 'Randomise so widely that the gains become at least 1.5° worse in the perfect world.' },
];
export interface State { mass: Spread; delay: Spread; searched: boolean; tried: boolean }
export function met({ mass, delay, searched, tried }: State): string[] {
  if (!searched) return [];
  const { kp, kd } = train(mass, delay);
  const robot = reach(kp, kd, ROBOT).error;
  const own = reach(kp, kd, { mass: 0.5, delay: 0 }).error;
  return [
    tried && mass === 'none' && delay === 'none' && robot > 10 && 'fooled',
    tried && mass !== 'none' && delay === 'none' && robot > 10 && 'wrong',
    tried && robot <= 8.5 && 'survive',
    own - reach(12, 0.6, { mass: 0.5, delay: 0 }).error >= 1.5 && 'cost',
  ].filter(Boolean) as string[];
}
