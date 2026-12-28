import { check, reallyHits, type Move } from '../logic/arm-plan';

export const tasks = [
  { id: 'blocked', task: 'With a check step of 2° or less, catch the straight move to goal B hitting something.' },
  { id: 'missed', task: 'Get the check to say clear for a straight move to goal B that really hits.' },
  { id: 'around', task: 'Add a via pose and find a move that a check of 2° or less calls clear, and that is clear.' },
];
export interface PlanState extends Move { pressed: boolean }
export function met(s: PlanState): string[] {
  if (!s.pressed) return [];
  const found = check(s);
  return [
    s.goal === 'b' && !s.via && s.step <= 2 && found && 'blocked',
    s.goal === 'b' && !s.via && !found && reallyHits(s) && 'missed',
    s.via && s.step <= 2 && !found && !reallyHits(s) && 'around',
  ].filter(Boolean) as string[];
}
