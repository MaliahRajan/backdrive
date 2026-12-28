export const tasks = [
  { id: 'up', task: 'Bring the whole board up with every line passing.' },
  { id: 'servo', task: 'With servos wired to the serial bus, pick a supply the board accepts but that damages XL330s.' },
  { id: 'fry', task: 'With the sensor wired, find what breaks it: a supply above what the board can take.' },
];
/** The wiring at the moment of switching on. */
export function met(s: { power: string; imu: string; servo: string; i2s: string }): string[] {
  return [
    s.power === '5' && s.imu === 'i2c' && s.servo === 'uart' && s.i2s === 'i2s' && 'up',
    s.power === '7' && s.servo === 'uart' && 'servo',
    s.power === '36' && s.imu === 'i2c' && 'fry',
  ].filter(Boolean) as string[];
}
