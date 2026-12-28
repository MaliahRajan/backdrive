import { replay } from '../logic/occupancy';

export const tasks = [
  { id: 'rooms', task: 'Map both rooms: at least 300 squares known and right, with none wrong.' },
  { id: 'smear', task: 'Break a map: take a scan with the position right, then scans with it wrong, until 15 or more known squares are wrong.' },
  { id: 'gone', task: 'Put the box in, get it onto the map, take it away, then scan until its square reads free again.' },
];
export function met(s: { history: string[]; clamp: boolean }): string[] {
  const r = replay(s.history, s.clamp);
  return [r.right >= 300 && r.wrong === 0 && 'rooms', r.wrong >= 15 && s.history.some((a) => a.endsWith('0')) && s.history.some((a) => a.endsWith('2')) && 'smear', r.cleared && 'gone'].filter(Boolean) as string[];
}
