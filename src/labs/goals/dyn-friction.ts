import { contact, type Floor } from '../logic/dyn-friction';

/** The present push and, if there was one, the push before it. */
export interface Push { force: number; angle: number; floor: Floor; prevForce: number | null; prevAngle: number | null; prevFloor: Floor | null; ran: boolean }

export const tasks = [
  { id: 'side', task: 'On wood, get at least 10 N of sideways push from a foot that does not slip.' },
  { id: 'harder', task: 'Make a foot slip, then push at least twice as hard at the same angle on the same floor. See whether that helps.' },
  { id: 'measure', task: 'Measure the unknown floor: a push that grips, then (or before) one that slips, on angles one degree apart.' },
];

export function met(s: Push): string[] {
  if (!s.ran) return [];
  const now = contact(s.force, s.angle, s.floor);
  const before = s.prevForce === null || s.prevAngle === null || s.prevFloor === null ? null : contact(s.prevForce, s.prevAngle, s.prevFloor);
  const harder = before !== null && before.slips && now.slips && s.floor === s.prevFloor && s.angle === s.prevAngle && s.force >= 2 * s.prevForce!;
  const measure = before !== null && s.floor === 'unknown' && s.prevFloor === 'unknown' && s.force > 0 && s.prevForce! > 0
    && now.slips !== before.slips && Math.abs(Math.abs(s.angle) - Math.abs(s.prevAngle!)) === 1;
  return [s.floor === 'wood' && !now.slips && Math.abs(now.side) >= 10 && 'side', harder && 'harder', measure && 'measure'].filter(Boolean) as string[];
}
