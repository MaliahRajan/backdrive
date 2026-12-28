import { judge, type Plan } from '../logic/trajectory';

export type State = Plan & { ran: boolean };
export const tasks = [
  { id: 'over', task: 'Break it: run a cubic or quintic curve that goes over a limit.' },
  { id: 'quintic', task: 'Run a quintic inside both limits in 1.45 s or less.' },
  { id: 'trapezoid', task: 'Run a trapezoid inside both limits in 1.10 s or less.' },
];
export function met(s: State): string[] {
  if (!s.ran) return [];
  const { possible, fast, harsh } = judge(s);
  const ok = possible && !fast && !harsh;
  return [
    (s.shape === 'cubic' || s.shape === 'quintic') && (fast || harsh) && 'over',
    s.shape === 'quintic' && ok && s.time <= 1.45 + 1e-9 && 'quintic',
    s.shape === 'trapezoid' && ok && s.time <= 1.1 + 1e-9 && 'trapezoid',
  ].filter(Boolean) as string[];
}
