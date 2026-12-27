import { paramCount, rmse, roundTrip } from '../logic/quant';

export const tasks = [
  { id: 'widest', task: 'At 5 M mult-adds a second, find the widest network that still fits the 20 ms tick.' },
  { id: 'coarse', task: 'Cut the precision until the error passes 0.05.' },
  { id: 'late', task: 'Find what breaks it: a network that misses the tick.' },
];
const signal = Array.from({ length: 120 }, (_, i) => Math.sin(i / 9) * 1.6 + Math.sin(i / 3.3) * 0.5);
const ms = (width: number, speed: number) => (paramCount([61, width, width / 2, width / 4, 14]) / (speed * 1e6)) * 1000;
export function met({ bits, width, speed }: { bits: number; width: number; speed: number }): string[] {
  return [
    speed === 5 && ms(width, speed) <= 20 && ms(width + 32, speed) > 20 && 'widest',
    bits < 32 && rmse(signal, roundTrip(signal, bits)) > 0.05 && 'coarse',
    ms(width, speed) > 20 && 'late',
  ].filter(Boolean) as string[];
}
