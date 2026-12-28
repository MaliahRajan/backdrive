export const tasks = [
  { id: 'fooled', task: 'Break it: with the ball on the left, make the robot steer right.' },
  { id: 'left', task: 'Under the warm lamp, with the ball on the left, get a steering value of −0.5 or below, taken from the ball.' },
  { id: 'dim', task: 'Dim the light to half or less and still find the ball.' },
];
export function met(s: { lamp: string; bright: number; ball: number; onBall: boolean; steer: number | null }): string[] {
  return [
    s.ball < 16 && s.steer !== null && s.steer > 0 && !s.onBall && 'fooled',
    s.lamp === 'warm' && s.onBall && s.steer !== null && s.steer <= -0.5 && 'left',
    s.onBall && s.bright <= 0.5 && 'dim',
  ].filter(Boolean) as string[];
}
