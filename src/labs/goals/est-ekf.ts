import { run, type Settings } from '../logic/extended-kalman';

export const tasks = [
  { id: 'help', task: 'Run a lap with no posts, then a lap with two posts from the same start heading, and at least halve the typical miss.' },
  { id: 'wrap', task: 'Get a lap with one post under 10 cm, then switch the angle wrap off, keep the rest, and see the miss pass 100 cm.' },
  { id: 'lost', task: 'With the wrap on, find a start heading error where one post misses by over 12 cm, then fix it with two posts from the same start.' },
];

export const encode = (s: Settings) => `${s.posts}|${s.wrapping ? 1 : 0}|${s.error}`;
export function decode(t: string): Settings {
  const [posts, wrapping, error] = t.split('|').map(Number);
  return { posts: posts!, wrapping: wrapping === 1, error: error! };
}

/** `history` holds one entry for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map(decode).map((s) => ({ ...s, miss: run(s).miss }));
  const done = new Set<string>();
  runs.forEach((r, i) => {
    const before = runs.slice(0, i);
    if (r.wrapping && r.posts === 2 && before.some((b) => b.posts === 0 && b.error === r.error && r.miss < b.miss / 2)) done.add('help');
    if (!r.wrapping && r.posts === 1 && r.miss > 100 && before.some((b) => b.wrapping && b.posts === r.posts && b.error === r.error && b.miss < 10)) done.add('wrap');
    if (r.wrapping && r.posts === 2 && r.miss < 5 && before.some((b) => b.wrapping && b.posts === 1 && b.error === r.error && b.miss > 12)) done.add('lost');
  });
  return tasks.map((t) => t.id).filter((id) => done.has(id));
}
