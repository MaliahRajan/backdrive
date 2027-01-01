/** When to ask for a sign-in: after enough lessons done or enough time on the site, on the next new lesson.
 *  The count is kept in this browser only. */
import { signInAfter } from '../config';
import { load, type Progress } from './progress';

const KEY = 'barebots.usage';
export interface Usage { seconds: number; opened: string[] }
export type Reason = 'lessons' | 'minutes';

export function readUsage(raw: string | null): Usage {
  try {
    const u = JSON.parse(raw ?? '') as Partial<Usage>;
    return { seconds: Number(u.seconds) || 0, opened: Array.isArray(u.opened) ? u.opened : [] };
  } catch { return { seconds: 0, opened: [] }; }
}

/** Why a signed-out reader should be asked before reading this lesson, or null to let them read. */
export function reason(lesson: string, usage: Usage, progress: Progress, after = signInAfter): Reason | null {
  // What someone has already started is never taken back.
  if (usage.opened.includes(lesson) || lesson in progress.done || lesson in progress.seen) return null;
  if (after.lessons && Object.keys(progress.done).length >= after.lessons) return 'lessons';
  if (after.minutes && usage.seconds >= after.minutes * 60) return 'minutes';
  return null;
}

const stored = (): Usage => { try { return readUsage(localStorage.getItem(KEY)); } catch { return readUsage(null); } };
const change = (fn: (u: Usage) => void) => {
  const u = stored();
  fn(u);
  try { localStorage.setItem(KEY, JSON.stringify(u)); } catch { /* blocked: nobody is asked for time spent */ }
};

export const reasonFor = (lesson: string) => reason(lesson, stored(), load());
export const noteOpened = (lesson: string) => change((u) => { if (!u.opened.includes(lesson)) u.opened.push(lesson); });

/** Counts time with the page in view and the reader doing something in the last two minutes. */
export function countTime(step = 5): void {
  let last = Date.now();
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'scroll']) addEventListener(type, () => { last = Date.now(); }, { passive: true, capture: true });
  setInterval(() => {
    if (document.visibilityState === 'visible' && Date.now() - last < 120_000) change((u) => { u.seconds += step; });
  }, step * 1000);
}
