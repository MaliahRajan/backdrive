import { pinCurrent, type Pin } from '../logic/sig';

export const tasks = [
  { id: 'burn', task: 'Connect something that takes more than the pin’s 16 mA limit.' },
  { id: 'led', task: 'Light the LED with between 2 mA and 8 mA.' },
  { id: 'motor', task: 'In this model only, add resistance until the motor is within 16 mA, and see that it cannot turn. A resistor does not make a motor safe on a real pin.' },
];
export function met(s: Pin & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const { amps, over } = pinCurrent(s);
  return [over && 'burn', s.load === 'led' && amps >= 0.002 && amps <= 0.008 && 'led', s.load === 'motor' && !over && 'motor'].filter(Boolean) as string[];
}
