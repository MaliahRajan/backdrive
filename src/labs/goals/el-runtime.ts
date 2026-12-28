import { battery, type Load } from '../logic/electronics';

export const tasks = [
  { id: 'long', task: 'With the computer at 1.5 A or more and each motor at 0.5 A or more, run for at least 90 minutes.' },
  { id: 'over', task: 'Cause a fault: ask the pack for more current than its C rating allows.' },
  { id: 'work', task: 'In “Work it out”, type two right run times in a row.' },
];
export function met(s: Load & { streak: number }): string[] {
  const { minutes, over } = battery(s);
  return [s.computer >= 1.5 && s.motor >= 0.5 && minutes >= 90 && !over && 'long', over && 'over', s.streak >= 2 && 'work'].filter(Boolean) as string[];
}
