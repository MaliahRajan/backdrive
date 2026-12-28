import { joint, type Bolted } from '../logic/asm-bolt';

export const tasks = [
  { id: 'crush', task: 'Tighten until the plastic under a screw head is crushed.' },
  { id: 'hold', task: 'Hold 1 kg or more with twice the friction torque it needs, without crushing.' },
  { id: 'gentle', task: 'Do the same with no more than 0.15 N·m on each screw.' },
];
export function met(s: Bolted): string[] {
  const { load, holds, crushed } = joint(s);
  const good = s.mass >= 1 && holds >= 2 * load && !crushed;
  return [crushed && 'crush', good && 'hold', good && s.torque <= 0.151 && 'gentle'].filter(Boolean) as string[];
}
