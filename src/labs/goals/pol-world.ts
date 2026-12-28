import { drive, type Data } from '../logic/pol-world';

export interface Try { data: Data; kp: number; kd: number; real: boolean }
export const tasks = [
  { id: 'fooled', task: 'Fool yourself: find a controller that looks excellent in the model and overshoots by more than 20 cm on the cart.' },
  { id: 'careful', task: 'Keep the gentle model, and find a controller for which dream and cart agree within 1 cm and the cart’s average miss is under 30 cm.' },
  { id: 'fixed', task: 'Now get a model you can trust when pushing hard: a push gain of 32 or more, agreeing within 1 cm.' },
  { id: 'good', task: 'Find a controller with an average miss on the cart below 18.3 cm.' },
];
export function met(s: Try): string[] {
  if (!s.real) return [];
  const dream = drive(s.data, s.kp, s.kd), cart = drive('real', s.kp, s.kd);
  const agree = Math.abs(dream.miss - cart.miss) < 0.01;
  return [dream.miss < 0.1 && cart.far > 1.2 && 'fooled', s.data === 'gentle' && agree && cart.miss < 0.3 && 'careful',
    s.data === 'hard' && s.kp >= 32 && agree && 'fixed', cart.miss < 0.183 && 'good'].filter(Boolean) as string[];
}
