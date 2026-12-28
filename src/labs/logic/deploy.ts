/** A pretend robot that software is shipped to. Matches lesson-code/testing-deployment/03_ship.py. */
export type Change = 'message' | 'rule' | 'setting';
/** What each change does on the test computer and on the robot. */
export const CHANGES: Record<Change, { tests: boolean; starts: boolean }> = {
  message: { tests: true, starts: true },   // a new log line
  rule: { tests: false, starts: true },     // the stop rule is broken
  setting: { tests: true, starts: false },  // needs a settings file only the laptop has
};
export interface Ship { running: 'old' | Change; previous: boolean; tested: Change | null }
export const start: Ship = { running: 'old', previous: false, tested: null };
export const works = (s: Ship) => s.running === 'old' || (CHANGES[s.running].tests && CHANGES[s.running].starts);

export function deploy(s: Ship, change: Change, keep: boolean): Ship {
  // Overwriting destroys the old version; keeping it leaves a way back.
  return { ...s, running: change, previous: keep };
}
export const rollback = (s: Ship): Ship => (s.previous && s.running !== 'old' ? { ...s, running: 'old', previous: false } : s);
