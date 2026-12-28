import { drive, type Wall } from '../logic/basics';

export const tasks = [
  { id: 'close', task: 'Stop 5 cm or less from the wall without touching it.' },
  { id: 'crash', task: 'With the sensor working, find settings that still crash.' },
  { id: 'stuck', task: 'Break the sensor and see what your stopping rule is worth.' },
];
export function met(s: Wall): string[] {
  const { gap, crashed } = drive(s);
  return [!s.stuck && !crashed && gap <= 5 && 'close', !s.stuck && crashed && 'crash', s.stuck && crashed && 'stuck'].filter(Boolean) as string[];
}
