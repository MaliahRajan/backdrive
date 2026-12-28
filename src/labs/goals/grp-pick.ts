import { lift, type Lift } from '../logic/grip';

export const tasks = [
  { id: 'egg', task: 'Lift the egg with fingers, speeding up at 5 m/s² or more, without harming it. Press Lift.' },
  { id: 'crush', task: 'Soft pads are not harmless: find a lift that damages an object while using them.' },
  { id: 'wide', task: 'Watch the jaws fail on the metal plate, then lift the plate another way.' },
  { id: 'porous', task: 'Watch suction fail on the cloth bag, then lift the bag another way.' },
];
export interface PickState extends Lift { pressed: boolean; failed: string[] }
export function met(s: PickState): string[] {
  if (!s.pressed) return [];
  const result = lift(s), held = result === 'held';
  return [
    s.object === 'egg' && s.tool !== 'suction' && s.accel >= 5 && held && 'egg',
    result === 'damaged' && s.tool === 'soft' && 'crush',
    s.object === 'plate' && held && s.failed.includes('plate:jaws') && 'wide',
    s.object === 'bag' && held && s.tool !== 'suction' && s.failed.includes('bag:suction') && 'porous',
  ].filter(Boolean) as string[];
}
