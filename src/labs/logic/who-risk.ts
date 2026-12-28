// A made-up scoring scale of 1 to 4 for teaching. It is not taken from any standard.
export interface Measure { label: string; lessSevere: number; lessLikely: number; removed?: boolean }
export interface Hazard { name: string; severity: number; likelihood: number; measures: Record<string, Measure> }
export const LIMIT = 4;

const none: Measure = { label: 'Do nothing', lessSevere: 0, lessLikely: 0 };
const sign: Measure = { label: 'Warning sign', lessSevere: 0, lessLikely: 1 };
const m = (label: string, lessSevere: number, lessLikely: number, removed = false): Measure => ({ label, lessSevere, lessLikely, removed });

export const hazards: Hazard[] = [
  { name: 'Gripper closes on a finger', severity: 2, likelihood: 4, measures: { none, sign, a: m('Weaker grip', 1, 0), b: m('Guard round the jaws', 0, 2), remove: m('Take the gripper off', 0, 0, true) } },
  { name: 'Arm swings into a face', severity: 3, likelihood: 3, measures: { none, sign, a: m('Lower the arm speed', 1, 0), b: m('Shorter arm, cannot reach head height', 0, 2), remove: m('Take the arm off', 0, 0, true) } },
  { name: 'Base drives off the desk', severity: 3, likelihood: 3, measures: { none, sign, a: m('A lighter base', 1, 0), b: m('A raised edge round the desk', 0, 2), remove: m('Unplug the wheels', 0, 0, true) } },
  { name: 'Damaged wire after the fuse shorts', severity: 4, likelihood: 3, measures: { none, sign, a: m('Fuse near the battery', 2, 0), b: m('Fuse and a sleeve over the wire', 2, 1), remove: m('Take the battery out for good', 0, 0, true) } },
  { name: 'Tool bridges battery terminals', severity: 4, likelihood: 3, measures: { none, sign, a: m('Fuse (terminals stay live)', 0, 0), b: m('Battery out and capped for repairs', 0, 2), remove: m('Take the battery out for good', 0, 0, true) } },
  { name: 'Arm restarts unexpectedly', severity: 3, likelihood: 3, measures: { none, sign, a: m('A software pause flag', 0, 1), b: m('Latched stop and separate start', 0, 2), remove: m('Never power the arm', 0, 0, true) } },
];

export function score(h: Hazard, key: string): number {
  const x = h.measures[key]!;
  return x.removed ? 0 : Math.max(1, h.severity - x.lessSevere) * Math.max(1, h.likelihood - x.lessLikely);
}
export function assess(chosen: string[]) {
  const scores = hazards.map((h, i) => score(h, chosen[i]!));
  return { scores, high: scores.filter((s) => s > LIMIT).length, lost: hazards.some((h, i) => h.measures[chosen[i]!]!.removed) };
}
