import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { solve } from '../../src/labs/logic/see3-marker';
import { met } from '../../src/labs/goals/see3-marker';

describe('the marker lab', () => {
  it('solves as the Python search does', () => {
    const out = readFileSync('lesson-code/fiducial-markers/03_search.py.out', 'utf8');
    const blocks = out.split(/^true /m).slice(1);
    expect(blocks.length).toBe(4);
    for (const block of blocks) {
      const [, z, tilt, noise, pic, printed] = block.match(/([\d.]+) m, (-?\d+) deg, noise ([\d.]+) px, picture (\d+), print (\d+)/)!;
      const fits = solve({ z: Number(z), tilt: Number(tilt), noise: Number(noise), picture: Number(pic), printed: Number(printed) });
      [...block.matchAll(/Z = ([\d.]+) m, tilt\s+(-?\d+) deg, error ([\d.]+)/g)].forEach(([, Z, t, e], i) => {
        expect(fits[i]!.Z).toBeCloseTo(Number(Z), 2);
        expect(fits[i]!.tilt).toBe(Number(t));
        expect(fits[i]!.error).toBeCloseTo(Number(e), 2);
      });
    }
  });
  it('wants a prediction and a picture', () => {
    const base = { z: 0.8, tilt: 0, noise: 0, picture: 1, printed: 100 };
    expect(met({ ...base, guess: 'none', taken: false })).toEqual([]);
    expect(met({ ...base, guess: 'distance', taken: true })).toEqual([]);
    expect(met({ ...base, printed: 90, guess: 'distance', taken: true })).toEqual(['scale']);
    expect(met({ z: 2.5, tilt: 10, noise: 0.3, picture: 2, printed: 100, guess: 'tilt', taken: true })).toEqual(['flip']);
    expect(met({ z: 1, tilt: 30, noise: 0.3, picture: 1, printed: 100, guess: 'fine', taken: true })).toEqual(['good']);
  });
});
