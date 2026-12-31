/** Google Analytics, through Firebase. It runs on the published site only, so that local work and tests are not counted. */
import { site } from '../config';

type Send = (name: string, params?: Record<string, string>) => void;

async function start(): Promise<Send | null> {
  if (location.hostname !== new URL(site.url).hostname) return null;
  try {
    const [{ getAnalytics, isSupported, logEvent }, { app }] = await Promise.all([import('firebase/analytics'), import('../lib/firebase')]);
    if (!(await isSupported())) return null;
    const analytics = getAnalytics(app);
    return (name, params) => logEvent(analytics, name, params);
  } catch { return null; /* blocked: the site works without it */ }
}

const ready = start();

export function track(name: string, params?: Record<string, string>): void {
  void ready.then((send) => send?.(name, params));
}
