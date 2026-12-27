import { speedByCounting } from '../logic/encoders';

export const tasks = [
  { id: 'fine', task: 'Make one count worth less than 10% of the true speed.' },
  { id: 'short', task: 'At 3 rad/s, find the shortest window that does it.' },
  { id: 'zero', task: 'Find what breaks it: at 1 rad/s or more, readings that jump between zero and over twice the true speed.' },
];
const step = (ms: number) => (2 * Math.PI) / (2 * ms);
export function met({ speed, ms }: { speed: number; ms: number }): string[] {
  const values = speedByCounting(ms / 1000, Math.ceil(0.2 / (ms / 1000)), speed, 2000);
  return [
    step(ms) < 0.1 * speed && 'fine',
    speed === 3 && step(ms) < 0.3 && step(ms - 1) >= 0.3 && 'short',
    speed >= 1 && Math.min(...values) === 0 && Math.max(...values) > 2 * speed && 'zero',
  ].filter(Boolean) as string[];
}
