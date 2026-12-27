import { run } from '../logic/feedback';

export const tasks = [
  { id: 'reject', task: 'Finish within 0.5° of the target despite a knock of 0.2 N·m or more.' },
  { id: 'lie', task: 'Show that feedback cannot fix a lying sensor: finish 3° or more off with the loop closed.' },
  { id: 'wrong', task: 'Find what breaks it: make every correction push the wrong way.' },
];
export function met(s: { closed: boolean; sign: 1 | -1; friction: number; knock: number; off: number }): string[] {
  if (!s.closed) return [];
  if (s.sign === -1) return ['wrong'];
  const end = run({ closed: true, friction: s.friction, nudge: s.knock, sign: 1, offset: (s.off * Math.PI) / 180 }).at(-1)!;
  const miss = Math.abs((end * 180) / Math.PI - 30);
  return [Math.abs(s.knock) >= 0.2 && miss < 0.5 && 'reject', Math.abs(s.off) >= 3 && miss >= 3 && 'lie'].filter(Boolean) as string[];
}
