import { compare, type Check } from '../logic/mdl-urdf';

export const tasks = [
  { id: 'fooled', task: 'Make Compare report that the hands agree while the elbow axis in the file is wrong.' },
  { id: 'repair', task: 'Correct all four entries, then compare at two different elbow angles between 30° and 120°, either way.' },
  { id: 'unseen', task: 'Make the hands agree at an elbow angle of 30° or more while the upper arm is still drawn in the wrong place.' },
  { id: 'limit', task: 'Find what a wrong limit breaks: a file that puts the hand where the real arm cannot go.' },
];
export function met(s: { history: Check[] }): string[] {
  const done = s.history.map((c) => ({ c, r: compare(c) }));
  const tested = new Set(done.filter(({ c, r }) => r.fileRight && Math.abs(c.q2) >= 30 && Math.abs(c.q2) <= 120).map(({ c }) => c.q2));
  return [
    done.some(({ c, r }) => r.agree && c.axis !== 1) && 'fooled',
    tested.size >= 2 && 'repair',
    done.some(({ c, r }) => r.agree && !r.shapeRight && Math.abs(c.q2) >= 30) && 'unseen',
    done.some(({ c, r }) => !r.agree && c.elbowX === 0.2 && c.axis === 1 && c.limit > 2.1 && Math.abs(c.q2) > 121) && 'limit',
  ].filter(Boolean) as string[];
}
