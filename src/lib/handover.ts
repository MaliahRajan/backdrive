/** A browser keeps progress per address, so a move has to carry it: the old address puts it in the link,
 *  and the new one adds it to what it already has. */
import { KEY, merge, parse } from './progress';
import { readUsage } from './sign-in-rule';

export const MARK = '#bb-move=';
const THEME = 'backdrive.theme';
const USAGE = 'barebots.usage';

export interface Parcel { progress?: string; theme?: string; usage?: string; hash?: string }
type Read = (key: string) => string | null;

export function pack(get: Read, hash: string): string {
  const parcel: Parcel = { progress: get(KEY) ?? undefined, theme: get(THEME) ?? undefined, usage: get(USAGE) ?? undefined, hash: hash || undefined };
  return encodeURIComponent(JSON.stringify(parcel));
}

export function unpack(text: string): Parcel | null {
  try {
    const p: unknown = JSON.parse(decodeURIComponent(text));
    return typeof p === 'object' && p !== null ? (p as Parcel) : null;
  } catch { return null; }
}

/** What to write at the new address. Nothing already there is lost. */
export function combine(parcel: Parcel, get: Read): [key: string, value: string][] {
  const out: [string, string][] = [];
  if (typeof parcel.progress === 'string') out.push([KEY, JSON.stringify(merge(parse(get(KEY)), parse(parcel.progress)))]);
  if (typeof parcel.theme === 'string' && get(THEME) === null) out.push([THEME, parcel.theme === 'dark' ? 'dark' : 'light']);
  if (typeof parcel.usage === 'string') {
    const here = readUsage(get(USAGE)), there = readUsage(parcel.usage);
    out.push([USAGE, JSON.stringify({ seconds: Math.max(here.seconds, there.seconds), opened: [...new Set([...here.opened, ...there.opened])] })]);
  }
  return out.filter(([key, value]) => value !== get(key));
}
