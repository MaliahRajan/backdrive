import { LOOP_LIMIT, sweep, type Route } from '../logic/asm-route';

export const tasks = [
  { id: 'break', task: 'Sweep a route that pulls the cable tight.' },
  { id: 'safe', task: 'With both ties 35 mm or more from the joint, pass a sweep: never tight, loop no more than 30 mm.' },
  { id: 'off', task: 'Pass a sweep with the cable 20 mm or more to one side of the axis.' },
];
export function met(r: Route): string[] {
  const { tight, loop } = sweep(r);
  const ok = !tight && loop <= LOOP_LIMIT;
  return [tight && 'break', ok && r.a >= 35 && r.b >= 35 && 'safe', ok && Math.abs(r.h) >= 20 && 'off'].filter(Boolean) as string[];
}
