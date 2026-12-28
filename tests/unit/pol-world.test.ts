import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { accel, drive } from '../../src/labs/logic/pol-world';
import { met } from '../../src/labs/goals/pol-world';

const out = readFileSync('lesson-code/world-models/02_dream.py.out', 'utf8').trim().split('\n');

describe('world model lab maths matches the lesson programs', () => {
  it('gets the same misses', () => {
    const cases = [['gentle', 'gentle'], ['gentle', 'real'], ['hard', 'hard'], ['hard', 'real']] as const;
    cases.forEach(([data, world], i) => {
      const [kp, kd] = [out[i]!.match(/kp=\s*(\d+)/)![1], out[i]!.match(/kd=\s*(\d+)/)![1]].map(Number);
      const r = drive(world === 'real' ? 'real' : data, kp!, kd!);
      expect(out[i]).toContain(`average miss ${(100 * r.miss).toFixed(1).padStart(4)} cm, farthest ${r.far.toFixed(2)} m`);
    });
    expect(accel('gentle', 8, 0)).toBeCloseTo(7.99, 2);
    expect(accel('hard', 5, 0)).toBeCloseTo(3, 2);
  });
  it('passes nothing at the start and every mission somewhere', () => {
    expect(met({ data: 'gentle', kp: 2, kd: 6, real: false })).toEqual([]);
    expect(met({ data: 'gentle', kp: 2, kd: 6, real: true })).toEqual([]);
    expect(met({ data: 'gentle', kp: 64, kd: 8, real: true })).toContain('fooled');
    expect(met({ data: 'gentle', kp: 4, kd: 2, real: true })).toContain('careful');
    expect(met({ data: 'hard', kp: 64, kd: 16, real: true })).toContain('fixed');
    expect(met({ data: 'gentle', kp: 32, kd: 8, real: true })).toContain('good');
  });
});
