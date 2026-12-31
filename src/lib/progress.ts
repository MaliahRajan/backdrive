/** All reading and writing of learner state goes through this file, so that
 *  Phase 2 can swap localStorage for a synced store without touching pages. */
export interface Review { box: number; due: string }
export interface Progress {
  done: Record<string, string>;
  seen: Record<string, string[]>;
  answers: Record<string, boolean>;
  review: Record<string, Review>;
  days: string[];
  badges: string[];
  best: Record<string, number>;
}
export interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

/** The site's old name, kept on purpose: a new key would lose everyone's progress. */
export const KEY = 'backdrive.progress.v1';

export const empty = (): Progress => ({ done: {}, seen: {}, answers: {}, review: {}, days: [], badges: [], best: {} });

export function today(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return today(new Date(y!, m! - 1, d! + n));
}

const isObj = (v: unknown): v is Record<string, never> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Accepts anything and returns a valid Progress: bad or old data never breaks a page. */
export function parse(raw: string | null): Progress {
  const out = empty();
  if (!raw) return out;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isObj(data)) return out;
    const d = data as Partial<Progress>;
    for (const k of ['done', 'seen', 'answers', 'review', 'best'] as const) if (isObj(d[k])) out[k] = d[k] as never;
    for (const k of ['days', 'badges'] as const) if (Array.isArray(d[k])) out[k] = d[k].filter((x) => typeof x === 'string');
  } catch { /* corrupt JSON: start fresh */ }
  return out;
}

function browserStore(): Store | null {
  try { return (globalThis as { localStorage?: Store }).localStorage ?? null; } catch { return null; }
}

export function load(store: Store | null = browserStore()): Progress {
  try { return parse(store?.getItem(KEY) ?? null); } catch { return empty(); }
}

export function save(p: Progress, store: Store | null = browserStore(), announce = true): void {
  try { store?.setItem(KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ }
  // Lets account sync know there is something new to upload.
  const page = globalThis as { dispatchEvent?: (e: any) => unknown };
  if (announce) page.dispatchEvent?.(new Event('progress:saved'));
}

/** Combine two copies (this browser and the account). Nothing either one has is lost. */
export function merge(a: Progress, b: Progress): Progress {
  const out = empty();
  const union = (x: string[] = [], y: string[] = []) => [...new Set([...x, ...y])].sort();
  for (const k of new Set([...Object.keys(a.done), ...Object.keys(b.done)])) out.done[k] = [a.done[k], b.done[k]].filter(Boolean).sort()[0]!;
  for (const k of new Set([...Object.keys(a.seen), ...Object.keys(b.seen)])) out.seen[k] = union(a.seen[k], b.seen[k]);
  out.answers = { ...b.answers, ...a.answers };
  for (const k of new Set([...Object.keys(a.review), ...Object.keys(b.review)])) {
    const x = a.review[k], y = b.review[k];
    out.review[k] = !x ? y! : !y ? x : y.due > x.due ? y : x;
  }
  out.days = union(a.days, b.days);
  out.badges = union(a.badges, b.badges);
  for (const k of new Set([...Object.keys(a.best), ...Object.keys(b.best)])) out.best[k] = Math.max(a.best[k] ?? 0, b.best[k] ?? 0);
  return out;
}

export function update(fn: (p: Progress) => void, store: Store | null = browserStore()): Progress {
  const p = load(store);
  fn(p);
  save(p, store);
  return p;
}

export function reset(store: Store | null = browserStore()): void {
  try { store?.removeItem(KEY); } catch { /* blocked */ }
}

export function touchDay(p: Progress, day = today()): void {
  if (!p.days.includes(day)) p.days.push(day);
}

/** Consecutive study days ending today (or yesterday, so a streak is not lost mid-day). */
export function streak(days: string[], now = today()): number {
  const set = new Set(days);
  let day = set.has(now) ? now : addDays(now, -1);
  let n = 0;
  while (set.has(day)) { n++; day = addDays(day, -1); }
  return n;
}
