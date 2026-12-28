import { i2c, type I2cBus } from '../logic/buses';

export const tasks = [
  { id: 'fast', task: 'On a board with no pull-ups of its own, pass at 400 kHz with 200 pF of wire.' },
  { id: 'strong', task: 'Break it: add pull-ups until a chip cannot drag the line low.' },
  { id: 'slow', task: 'Break it on the 1.8 kΩ board: make the edges too slow for the clock.' },
];
/** The bus at the moment it is tested. */
export function met(s: I2cBus): string[] {
  const r = i2c(s);
  return [
    s.board === 0 && s.speed === 400000 && s.pf >= 200 && !r.none && !r.slow && !r.strong && 'fast',
    r.strong && 'strong',
    s.board === 1800 && r.slow && 'slow',
  ].filter(Boolean) as string[];
}
