import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { solve } from '../../src/labs/logic/trig-circle';
import { met } from '../../src/labs/goals/trig-circle';

const rows = (file: string) => readFileSync(`lesson-code/trigonometry/${file}.out`, 'utf8').trim().split('\n').slice(1);

describe('trigonometry lab maths matches the lesson programs', () => {
  it('finds the elbow', () => {
    for (const row of rows('03_circle.py')) {
      const [a, x, y] = row.trim().split(/\s+/).map(Number) as [number, number, number];
      const got = solve({ angle: a, radius: 0.2, method: 'atan2' });
      expect(got.x).toBeCloseTo(x, 3);
      expect(got.y).toBeCloseTo(y, 3);
    }
  });
  it('recovers the angle as Python does', () => {
    for (const row of rows('04_atan2.py').slice(0, 4)) {
      const [x, y, plain, full] = row.trim().split(/\s+/).map(Number) as [number, number, number, number];
      const radius = Math.hypot(x, y);
      expect(solve({ angle: full, radius, method: 'atan' }).back).toBeCloseTo(plain, 0);
      expect(solve({ angle: full, radius, method: 'atan2' }).back).toBeCloseTo(full, 0);
    }
    for (let angle = -180; angle <= 180; angle += 5) expect(solve({ angle, radius: 0.2, method: 'atan2' }).wrong).toBe(false);
  });
  it('passes missions only after a check', () => {
    const s = { angle: 30, radius: 0.2, method: 'atan2', checked: true } as const;
    expect(met({ ...s, angle: 150, checked: false })).toEqual([]);
    expect(met(s)).toEqual([]);
    expect(met({ ...s, angle: 150 })).toEqual(['half']);
    expect(met({ ...s, angle: 115, radius: 0.15 })).toEqual(['arc']);
    expect(met({ ...s, angle: 145, method: 'atan' })).toEqual(['atan']);
    expect(met({ ...s, angle: 90, method: 'atan' })).toEqual([]);
  });
});
