/** The two-joint arm of the first build. tests/unit/asm.test.ts checks this against lesson-code/first-build/. */
export const L1 = 0.1, L2 = 0.08; // m
export const M1 = 0.015, M2 = 0.01, SERVO = 0.018; // kg: two printed links (estimates) and the elbow servo
export const STALL = 0.52; // N·m at 5 V, from the XL330-M288 manual
export const LIMIT = STALL / 3; // our holding limit
export const SHOULDER = 0.12; // height of the shoulder above the table, m
export const CLEAR = 0.01; // m kept above the table

export interface Pose { q1: number; q2: number; grams: number }
const rad = (d: number) => (d * Math.PI) / 180;
export function arm({ q1, q2, grams }: Pose) {
  const c1 = Math.cos(rad(q1)), c12 = Math.cos(rad(q1 + q2)), p = grams / 1000;
  const elbow = { x: L1 * c1, y: L1 * Math.sin(rad(q1)) };
  const tip = { x: elbow.x + L2 * c12, y: elbow.y + L2 * Math.sin(rad(q1 + q2)) };
  const shoulderTorque = 9.81 * (M1 * (L1 / 2) * c1 + SERVO * L1 * c1 + M2 * (L1 * c1 + (L2 / 2) * c12) + p * (L1 * c1 + L2 * c12));
  const elbowTorque = 9.81 * (M2 * (L2 / 2) * c12 + p * L2 * c12);
  const low = Math.min(elbow.y, tip.y) + SHOULDER;
  return { elbow, tip, shoulderTorque, elbowTorque, low, hits: low < CLEAR - 1e-9, over: Math.max(Math.abs(shoulderTorque), Math.abs(elbowTorque)) > LIMIT };
}

export const STEPS = ['Measure the supply, nothing connected', 'Servo A alone: ping it, expect ID 1', 'Servo B alone: ping it, expect ID 2', 'Chain both: ping 1 and 2', 'Bare horns: hold, then a small move', 'Links on: a small move to a known pose'] as const;
export const FULL = STEPS.length + 1;
export type Fault = 'supply' | 'sameid' | 'cable' | 'horn';
export const FAULTS: [Fault, string][] = [['supply', 'The supply is set to the wrong voltage'], ['sameid', 'Both servos have the same ID'], ['cable', 'A broken data wire in the second lead'], ['horn', 'The elbow horn is fitted in the wrong position']];

export interface Result { pass: boolean; broke: boolean; text: string }
/** Try step `step` (1 to 6, or FULL) when `done` steps have passed in order. `fault` is null once repaired. */
export function attempt(step: number, done: number, fault: Fault | null): Result {
  const no = (text: string, broke = false): Result => ({ pass: false, broke, text });
  const yes = (text: string): Result => ({ pass: true, broke: false, text });
  if (fault === 'supply' && step > 1) return no('12 V reached a servo that allows 3.7 to 6 V. In this model it is destroyed. Start a new build.', true);
  if (step > done + 1) {
    if (step === FULL && fault) return no('A full-reach move on an untested arm: it lurched into the table. Any of several things could be to blame.', true);
    return no('You skipped steps. A failure here could be any of the untested parts, so this result tells you little.');
  }
  if (step === 1) return fault === 'supply' ? no('The meter reads 12.0 V. These servos allow 3.7 to 6 V.') : yes('5.0 V, centre pin positive.');
  if (step === 2) return yes('One reply: ID 1.');
  if (step === 3) return fault === 'sameid' ? no('One reply: ID 1. You planned ID 2 for this servo.') : yes('One reply: ID 2.');
  if (step === 4) return fault === 'cable' ? no('ID 1 answers. ID 2 is silent, although it answered on the first lead.') : fault === 'sameid' ? no('A garbled reply to 1, nothing from 2.') : yes('Both answer, each with its own ID.');
  if (step === 5) return fault === 'sameid' || fault === 'cable' ? no('One servo does not respond.') : yes('Each horn holds, then turns a few degrees the expected way.');
  if (step === 6) return fault === 'horn' ? no('Commanded to the middle, the forearm points 90 degrees from the drawing.') : fault ? no('The arm does not follow.') : yes('Both joints reach the known pose.');
  return fault ? no('The arm ends up somewhere you did not intend, and strikes the table.', true) : yes('A full sweep inside the planned limits.');
}
