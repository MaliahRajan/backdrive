export const tasks = [
  { id: 'pass', task: 'Carry 3 A or more, pass the check and run DRC.' },
  { id: 'close', task: 'Break the clearance rule without a short, then run DRC.' },
  { id: 'short', task: 'Find what breaks it: short the two nets, then run DRC.' },
];
export function met({ amps, width, need, gap }: { amps: number; width: number; need: number; gap: number }): string[] {
  return [amps >= 3 && width >= need && gap >= 0.2 - 1e-9 && 'pass', gap > 0 && gap < 0.2 - 1e-9 && 'close', gap <= 0 && 'short'].filter(Boolean) as string[];
}
