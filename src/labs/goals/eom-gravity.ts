import { creep, fit, letGo, MGL, type Reading } from '../logic/eom-gravity';

/** The creep tests taken so far, the settings, and whether Let go was pressed. */
export interface Bench { taken: string[]; share: number; grams: number; released: boolean }

export const readingsOf = (taken: string[]): Reading[] => taken.map((k) => {
  const [deg, dir] = k.split(':').map(Number);
  return creep(deg!, dir as 1 | -1);
});

export const tasks = [
  { id: 'hold', task: 'Creep both ways at three angles or more, then let go with no payload and have the arm stay within 1° of level.' },
  { id: 'oneside', task: 'Creep in one direction only, at three angles or more, and get an estimate at least 5% wrong. Then let go.' },
  { id: 'drop', task: 'Fit from both directions, then add a payload the model does not know and make the arm fall more than 20°.' },
];

export function met(s: Bench): string[] {
  if (!s.released) return [];
  const readings = readingsOf(s.taken);
  const estimate = fit(readings);
  if (estimate === null) return [];
  const up = new Set(readings.filter((r) => r.direction === 1).map((r) => r.deg));
  const down = new Set(readings.filter((r) => r.direction === -1).map((r) => r.deg));
  const both = [...up].filter((d) => down.has(d)).length;
  const oneWay = (up.size >= 3 && down.size === 0) || (down.size >= 3 && up.size === 0);
  const angle = letGo((s.share / 100) * estimate, s.grams);
  return [
    both >= 3 && s.grams === 0 && Math.abs(angle) <= 1 && 'hold',
    oneWay && Math.abs(estimate / MGL - 1) >= 0.05 && 'oneside',
    both >= 1 && s.grams > 0 && angle < -20 && Math.abs(letGo((s.share / 100) * estimate, 0)) <= 1 && 'drop',
  ].filter(Boolean) as string[];
}
