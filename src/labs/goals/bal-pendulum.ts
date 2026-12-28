import { run, type Strategy } from '../logic/bal-lip';

/** `push` in m/s, `step` in cm. */
export interface Shove { push: number; strategy: Strategy; step: number; ran: boolean }

export const tasks = [
  { id: 'catch', task: 'Without stepping, let the ankles catch a push of 0.35 m/s or more.' },
  { id: 'over', task: 'Break it: find a push that the ankle controller cannot stop.' },
  { id: 'step', task: 'Survive a push of 0.60 m/s or more by taking one step.' },
];

export function met(s: Shove): string[] {
  if (!s.ran) return [];
  const { fallen } = run(s.push, s.strategy, s.step / 100);
  return [
    s.strategy === 'ankle' && s.push >= 0.35 - 1e-9 && !fallen && 'catch',
    s.strategy === 'ankle' && fallen && 'over',
    s.strategy === 'step' && s.push >= 0.6 - 1e-9 && !fallen && 'step',
  ].filter(Boolean) as string[];
}
