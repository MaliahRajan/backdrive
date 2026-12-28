import { result, type Draw } from '../logic/pol-diffuse';

export const tasks = [
  { id: 'post', task: 'Break it: send more than half of the samples into the post.' },
  { id: 'both', task: 'Get at least five samples past each side, with none in the post.' },
  { id: 'lost', task: 'With some demonstrations on each side, find a setting where no sample passes left and none hits the post.' },
];
export function met(s: Draw): string[] {
  if (!s.run) return [];
  const r = result(s);
  return [r.post > 10 && 'post', r.left >= 5 && r.right >= 5 && r.post === 0 && 'both',
    s.left > 0 && r.left === 0 && r.post === 0 && 'lost'].filter(Boolean) as string[];
}
