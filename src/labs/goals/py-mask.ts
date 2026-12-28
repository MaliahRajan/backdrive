import { picked, result, type Pick } from '../logic/numpy-pick';

export const tasks = [
  { id: 'bad', task: 'Break it: let the bad reading make the closest distance nonsense.' },
  { id: 'clean', task: 'Ask for the closest real distance, using every real reading.' },
  { id: 'recent', task: 'With a slice, take the mean of the last three readings and no others.' },
];
export function met(s: Pick & { ran: boolean }): string[] {
  if (!s.ran) return [];
  const keep = picked(s).map(Number).join('');
  return [
    s.reduce === 'min' && result(s) === 0 && 'bad',
    s.reduce === 'min' && keep === '11110111' && 'clean',
    s.how === 'slice' && s.reduce === 'mean' && keep === '00000111' && 'recent',
  ].filter(Boolean) as string[];
}
