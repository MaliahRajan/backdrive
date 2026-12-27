import { addDays, type Progress } from './progress';

/** A missed question comes back after 1 day, then 3, then 7. */
export const GAPS = [1, 3, 7] as const;
export const SET_SIZE = 5;

/** Due reviews first, then questions never answered (finished lessons first). */
export function dailySet(ids: string[], p: Progress, day: string, size = SET_SIZE): string[] {
  const known = new Set(ids);
  const due = Object.entries(p.review)
    .filter(([id, r]) => known.has(id) && r.due <= day)
    .sort((a, b) => a[1].due.localeCompare(b[1].due) || a[0].localeCompare(b[0]))
    .map(([id]) => id);
  const fresh = ids.filter((id) => !(id in p.answers) && !(id in p.review));
  const lessonDone = (id: string) => (id.split(':')[0]! in p.done ? 0 : 1);
  fresh.sort((a, b) => lessonDone(a) - lessonDone(b));
  return [...due, ...fresh].slice(0, size);
}

export function record(p: Progress, id: string, right: boolean, day: string): void {
  p.answers[id] = right;
  const current = p.review[id];
  if (!right) {
    p.review[id] = { box: 0, due: addDays(day, GAPS[0]) };
  } else if (current && current.due <= day) {
    const box = current.box + 1;
    if (box >= GAPS.length) delete p.review[id];
    else p.review[id] = { box, due: addDays(day, GAPS[box]!) };
  }
}
