import { errors, track, type Mode } from '../logic/feedforward';

export const tasks = [
  { id: 'plain', task: 'Using feedback only, get the worst error under 10°.' },
  { id: 'wrong-mass', task: 'With the whole model and the mass wrong by 0.25 kg or more, keep the worst error under 5°.' },
  { id: 'miss', task: 'Find what breaks it: finish more than 10° from the plan.' },
];
export function met({ mode, mass, move, kp }: { mode: Mode; mass: number; move: number; kp: number }): string[] {
  const { worst, final } = errors(track({ mode, modelMass: mass, move, kp }));
  return [
    mode === 'feedback' && worst < 10 && 'plain',
    mode === 'full' && Math.abs(mass - 0.5) >= 0.25 - 1e-9 && worst < 5 && 'wrong-mass',
    final > 10 && 'miss',
  ].filter(Boolean) as string[];
}
