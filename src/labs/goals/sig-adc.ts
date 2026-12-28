import { adc, type Adc } from '../logic/sig';

export const tasks = [
  { id: 'damage', task: 'Cause a fault: put more than 3.3 V on the pin.' },
  { id: 'range', task: 'With the battery at 12.6 V, keep the pin safe and still use over 2.5 V of its range.' },
  { id: 'bits', task: 'Read one battery voltage with one divider at 8 bits, then at 12 bits.' },
];
export function met(s: Adc & { ran: boolean; previous: Adc | null }): string[] {
  if (!s.ran) return [];
  const { pin, over } = adc(s), p = s.previous;
  const same = p !== null && p.battery === s.battery && p.top === s.top && p.bottom === s.bottom;
  return [over && 'damage', s.battery === 12.6 && !over && pin > 2.5 && 'range', same && p.bits === 8 && s.bits === 12 && !over && 'bits'].filter(Boolean) as string[];
}
