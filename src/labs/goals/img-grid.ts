export const tasks = [
  { id: 'clip', task: 'Raise the exposure, and put the outline on a ball pixel whose red number is stuck at 255.' },
  { id: 'lost', task: 'Clip the red numbers of the whole ball, darken the picture, and see in Red numbers that they are still all equal. Leave the outline on the ball.' },
  { id: 'confused', task: 'Break a simple brightness rule: with exposure at 1 or lower and no added brightness, add noise, then outline a floor pixel that is brighter in grey than the darkest ball pixel.' },
];
export function met(s: { clip: boolean; lost: boolean; confused: boolean }): string[] {
  return [s.clip && 'clip', s.lost && 'lost', s.confused && 'confused'].filter(Boolean) as string[];
}
