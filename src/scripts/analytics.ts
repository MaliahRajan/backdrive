/** Every event goes through here. It is put on the data layer (for Google Tag Manager) and sent to Google Analytics.
 *  Nothing is sent anywhere except from the published site. The events are listed in docs/tracking.md. */
import { gtmId, oldHosts, site } from '../config';

export type Params = Record<string, string | number | boolean>;
type Layered = Window & { dataLayer?: unknown[] };
interface Sender { send(name: string, params: Params): void; user(id: string | null): void }

/** The Firebase account number of a signed-in reader, kept so that pages without sign-in code still know it. */
const UID_KEY = 'barebots.uid';
const stored = () => { try { return localStorage.getItem(UID_KEY); } catch { return null; } };

/** Whether someone signed in on this browser and has not signed out. */
export const signedIn = () => stored() !== null;

/** Cut to the length Analytics keeps, without email addresses or long numbers. */
export const clean = (text: string) =>
  text.replace(/\S+@\S+/g, '[email]').replace(/\d[\d\s-]{6,}\d/g, '[number]').replace(/\s+/g, ' ').trim().slice(0, 100);

/** What is true of the whole page, added to every event. */
function context(): Params {
  const path = location.pathname.slice(import.meta.env.BASE_URL.length).split('/')[0];
  const lesson = document.querySelector<HTMLElement>('[data-lesson]')?.dataset;
  return {
    page_type: path || 'home',
    signed_in: stored() ? 'yes' : 'no',
    ...(lesson && { lesson_id: lesson.lesson!, lesson_level: lesson.level!, module_id: lesson.module! }),
  };
}

function loadTagManager(w: Layered) {
  if (!gtmId) return;
  (w.dataLayer ??= []).push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: `https://www.googletagmanager.com/gtm.js?id=${gtmId}` }));
}

async function start(): Promise<Sender | null> {
  if (location.hostname !== new URL(site.url).hostname && !oldHosts.includes(location.hostname)) return null;
  loadTagManager(window);
  try {
    const [{ initializeAnalytics, isSupported, logEvent, setUserId, setUserProperties }, { app }] = await Promise.all([import('firebase/analytics'), import('../lib/firebase')]);
    if (!(await isSupported())) return null;
    const id = stored();
    const analytics = initializeAnalytics(app, { config: id ? { user_id: id } : {} });
    setUserProperties(analytics, { signed_in: id ? 'yes' : 'no', theme: document.documentElement.dataset.theme ?? 'light' });
    return {
      send: (name, params) => logEvent(analytics, name, params),
      user: (uid) => { setUserId(analytics, uid); setUserProperties(analytics, { signed_in: uid ? 'yes' : 'no' }); },
    };
  } catch { return null; /* blocked: the site works without it */ }
}

let ready: Promise<Sender | null> | undefined;
export const sender = () => (ready ??= start());

export function track(name: string, params: Params = {}): void {
  if (typeof window === 'undefined') return; // unit tests import pages' code without a browser
  const all: Params = { ...context(), ...params };
  for (const [k, v] of Object.entries(all)) if (typeof v === 'string') all[k] = clean(v);
  ((window as Layered).dataLayer ??= []).push({ event: 'bb_event', bb_name: name, ...all });
  void sender().then((s) => s?.send(name, all));
}

/** Ties what a signed-in reader does to their account number, never to their name or email address. */
export function identify(uid: string | null): void {
  if (stored() === uid) return;
  try {
    if (uid) localStorage.setItem(UID_KEY, uid);
    else localStorage.removeItem(UID_KEY);
  } catch { /* blocked */ }
  void sender().then((s) => s?.user(uid));
}
