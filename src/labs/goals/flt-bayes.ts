import { replay, type Model } from '../logic/flt-bayes';

export const tasks = [
  { id: 'find', task: 'With a model that allows mistakes, look and move until the filter gives the robot’s true place 70% or more.' },
  { id: 'blur', task: 'Get some place to 50% or more, then move without looking until no place has even 35%.' },
  { id: 'sure', task: 'With a model that says the sensor is never wrong, make the filter at least 90% sure of the wrong place.' },
];

/** `steps` has one letter for each press since the last start: L look, F faulty look, M move. */
export function met({ model, steps }: { model: Model; steps: string }): string[] {
  const done: string[] = [];
  const now = replay(model, steps);
  if (model === 'allows' && now.belief[now.place]! >= 0.7) done.push('find');
  const before = steps.replace(/M+$/, '');
  if (before !== steps && Math.max(...replay(model, before).belief) >= 0.5 && Math.max(...now.belief) < 0.35) done.push('blur');
  if (model === 'certain' && !now.dead && now.belief.some((b, i) => i !== now.place && b >= 0.9)) done.push('sure');
  return done;
}
