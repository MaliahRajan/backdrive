/** Moves a reader from an old address to the site's address, on every page. */
import { moveReaders, oldHosts, site } from '../config';
import { combine, MARK, pack, unpack } from '../lib/handover';

const get = (key: string) => localStorage.getItem(key);

export function move(): void {
  const home = new URL(site.url);
  try {
    if (moveReaders && oldHosts.includes(location.hostname)) {
      location.replace(`${home.origin}${location.pathname}${location.search}${MARK}${pack(get, location.hash)}`);
      return;
    }
    if (location.hostname !== home.hostname || !location.hash.startsWith(MARK)) return;
    const parcel = unpack(location.hash.slice(MARK.length));
    const hash = typeof parcel?.hash === 'string' && parcel.hash.startsWith('#') ? parcel.hash : '';
    history.replaceState(null, '', location.pathname + location.search + hash);
    // Only the old addresses may add to someone's progress: anyone can write a link.
    if (!parcel || !document.referrer || !oldHosts.includes(new URL(document.referrer).hostname)) return;
    const changes = combine(parcel, get);
    for (const [key, value] of changes) localStorage.setItem(key, value);
    // The page has already read what was there before.
    if (changes.length) location.reload();
  } catch { /* storage blocked: nothing to carry */ }
}
