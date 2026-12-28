import { attend, type Look } from '../logic/net-attention';

export const tasks = [
  { id: 'cup', task: 'With one of each object, press Attend and get an answer within 2 cm of the cup, which is 45 cm away.' },
  { id: 'blend', task: 'Make it fail: with two cups, give each cup at least 45% and see what distance comes out.' },
  { id: 'order', task: 'Get the cup again, within 2 cm, from the shuffled list.' },
];
export function met(s: Look): string[] {
  if (!s.ran) return [];
  const r = attend(s);
  const near = Math.abs(r.answer - 45) <= 2;
  const cups = r.shares.filter((_, i) => r.items[i]!.name === 'cup');
  return [s.list === 'one' && near && 'cup', s.list === 'two' && cups.every((v) => v >= 0.45) && 'blend', s.list === 'shuffled' && near && 'order'].filter(Boolean) as string[];
}
