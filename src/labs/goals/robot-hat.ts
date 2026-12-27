export const tasks = [
  { id: 'up', task: 'Bring the whole board up with every line passing.' },
  { id: 'servo', task: 'Find the supply that suits the board but would damage XL330 servos.' },
  { id: 'fry', task: 'Find what breaks it: a supply above what the board can take.' },
];
/** The wiring at the moment of switching on. */
export function met(s: { power: string; imu: string; servo: string; i2s: string }): string[] {
  return [
    s.power === '5' && s.imu === 'i2c' && s.servo === 'uart' && s.i2s === 'i2s' && 'up',
    s.power === '7' && 'servo',
    s.power === '36' && 'fry',
  ].filter(Boolean) as string[];
}
