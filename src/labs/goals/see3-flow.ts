import { estimate, matches, type Move, type Rule } from '../logic/see3-flow';

export const tasks = [
  { id: 'turn', task: 'Predict which move shifts near and far points alike, then make that move and take the picture.' },
  { id: 'twin', task: 'Keep one set of arrows. Then change the size of the world and the length of the step, and get the very same arrows again.' },
  { id: 'fooled', task: 'Break it: with a moving box, score all matches and get an estimate that is clearly wrong.' },
  { id: 'saved', task: 'With the box still moving and a step of 0.2 m or more, choose a scoring rule that gets the motion right.' },
];

export type Guess = 'none' | 'turn' | 'side' | 'forward';
export interface Lab extends Move { guess: Guess; rule: Rule | 'none'; taken: boolean; estimated: boolean; kept: Move | null }

export function same(a: Move, b: Move) {
  const p = matches(a), q = matches(b);
  return p.two.every(([x, y], i) => Math.hypot(x - q.two[i]![0], y - q.two[i]![1]) < 0.05 && Math.hypot(p.one[i]![0] - q.one[i]![0], p.one[i]![1] - q.one[i]![1]) < 0.05);
}

export function met(s: Lab): string[] {
  const out: string[] = [];
  if (s.taken && s.guess === 'turn' && s.distance === 0 && Math.abs(s.turn) >= 3) out.push('turn');
  const k = s.kept;
  if (s.taken && k && s.distance > 0 && k.distance > 0 && s.size !== k.size && Math.abs(s.distance - k.distance) > 0.01 && same(s, k)) out.push('twin');
  if (s.estimated && s.rule !== 'none' && s.box && s.distance > 0) {
    const { one, two } = matches(s), e = estimate(one, two, s.rule);
    const turn = Math.abs(e.turn - s.turn), way = Math.abs(((((e.direction - s.direction + 180) % 360) + 360) % 360) - 180);
    if (s.rule === 'all' && (turn >= 1.5 || way > 10)) out.push('fooled');
    if (s.rule === 'count' && s.distance >= 0.2 - 1e-9 && turn <= 1 && way <= 6) out.push('saved');
  }
  return out;
}
