/** Who is signed in, and keeping their progress in step. On a static preview there is no
 *  server: every call fails quietly and the site behaves as signed out. */
import { load, merge, parse, reset, save } from '../lib/progress';

export interface Me { user: { id: string; email: string; name: string } | null; pro: boolean }
const OWNER = 'backdrive.owner';
const ownerOf = () => { try { return localStorage.getItem(OWNER); } catch { return null; } };
const setOwner = (id: string | null) => { try { id ? localStorage.setItem(OWNER, id) : localStorage.removeItem(OWNER); } catch { /* blocked */ } };

export async function call<T>(path: string, method = 'GET', body?: unknown): Promise<{ ok: boolean; status: number; data: T | null }> {
  try {
    const res = await fetch(path, { method, headers: body === undefined ? undefined : { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    const isJson = res.headers.get('content-type')?.includes('application/json');
    return { ok: res.ok && !!isJson, status: res.status, data: isJson ? ((await res.json()) as T) : null };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

let cached: Promise<Me> | null = null;
export const me = () => (cached ??= call<Me>('/api/me').then((r) => {
  return r.ok && r.data ? r.data : { user: null, pro: false };
}));
/** True once someone has signed in on this browser, so anonymous visitors make no account requests. */
export const hasSignedIn = () => !!ownerOf();
/** Called by the account page right after sign-in, before the first sync. */
export const remember = (id: string) => { if (!ownerOf()) setOwner(id); };

export async function push(): Promise<void> {
  if (!(await me()).user) return;
  await call('/api/progress', 'PUT', load());
}

/** Pull the account's copy into this browser and send back anything it was missing. */
export async function sync(): Promise<void> {
  const { user } = await me();
  if (!user) return;
  // Someone else's progress left in this browser must not be copied into this account.
  if (ownerOf() && ownerOf() !== user.id) reset();
  setOwner(user.id);
  const remote = await call('/api/progress');
  if (!remote.ok) return;
  const before = JSON.stringify(load());
  const next = merge(load(), parse(JSON.stringify(remote.data)));
  save(next, undefined, false);
  await call('/api/progress', 'PUT', next);
  if (JSON.stringify(next) !== before) dispatchEvent(new Event('progress:synced'));
}

export async function signOut(): Promise<void> {
  await push();
  await call('/api/auth/sign-out', 'POST', {});
  reset();
  setOwner(null);
}

/** Forget the progress owner once the account itself is gone. */
export const forget = () => setOwner(null);

let timer = 0;
export function startSync(): void {
  if (!hasSignedIn()) return;
  void sync();
  addEventListener('progress:saved', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => void push(), 800);
  });
  addEventListener('pagehide', () => { if (timer) void push(); });
  // These two pages draw from progress once on load, so draw them again if the account had more.
  addEventListener('progress:synced', () => { if (/^\/(progress|learn)\/?$/.test(location.pathname)) location.reload(); });
}
