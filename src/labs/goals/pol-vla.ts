import { follow, type Vectors, type Word } from '../logic/pol-vla';

/** `tried` lists the runs the learner has made, as "word|vectors|bins". */
export interface Tries { tried: string[] }
export const tasks = [
  { id: 'coarse', task: 'Make it miss although it has picked the right block.' },
  { id: 'unseen', task: 'Break it with words: send it after scarlet and after lime while each word only has its own slot.' },
  { id: 'synonym', task: 'Now reach the right block for both scarlet and lime.' },
];
export function met(s: Tries): string[] {
  const runs = s.tried.map((t) => {
    const [word, kind, bins] = t.split('|') as [Word, Vectors, string];
    return { word, kind, ...follow(word, kind, Number(bins)) };
  });
  const both = (ok: (r: (typeof runs)[number]) => boolean) => (['scarlet', 'lime'] as const).every((w) => runs.some((r) => r.word === w && ok(r)));
  return [runs.some((r) => r.chose && !r.hit) && 'coarse', both((r) => r.kind === 'robot' && !r.hit) && 'unseen',
    both((r) => r.kind === 'text' && r.hit) && 'synonym'].filter(Boolean) as string[];
}
