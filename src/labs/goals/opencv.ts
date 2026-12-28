export const tasks = [
  { id: 'noisy', task: 'With noise at 20% or more, find the ball to within 2 pixels.' },
  { id: 'only', task: 'With noise 0 and blur 0, make the ball the only thing that is white.' },
  { id: 'fooled', task: 'Find what breaks it: with no noise and no blur, pull the estimate 10 pixels or more off the ball.' },
];
/** `off` is the distance from the estimate to the ball, or null with nothing white. */
export function met({ noise, blur, off }: { noise: number; blur: number; off: number | null }): string[] {
  return [noise >= 20 && off !== null && off < 2 && 'noisy', noise === 0 && blur === 0 && off !== null && off < 2 && 'only', noise === 0 && blur === 0 && off !== null && off >= 10 && 'fooled'].filter(Boolean) as string[];
}
