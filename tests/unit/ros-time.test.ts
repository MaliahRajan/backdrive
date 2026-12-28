import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lookup, type Motion, type When } from '../../src/labs/logic/ros-time';
import { met } from '../../src/labs/goals/ros-s-tf';

describe('the transform time model', () => {
  it('matches the Python program', () => {
    const out = readFileSync('lesson-code/ros2-transforms/02_time.py.out', 'utf8');
    const rows = [...out.matchAll(/^(drive|turn) +picture ([\d.]+) s old: latest +([\d.]+) cm out, picture time ([\d.]+) cm/gm)];
    expect(rows).toHaveLength(6);
    for (const [, m, d, latest, stamp] of rows) {
      expect((100 * lookup(m as Motion, Number(d), 'latest').error).toFixed(1)).toBe(latest);
      expect((100 * lookup(m as Motion, Number(d), 'stamp').error).toFixed(1)).toBe(stamp);
    }
    expect(lookup('drive', 0.1, 'now').why).toBe('future');
    expect(lookup('drive', 12, 'stamp').why).toBe('past');
  });
  it('passes no mission at the start and every mission somewhere', () => {
    expect(met({ motion: 'still', delay: 0.1, when: 'latest' })).toEqual([]);
    const seen = new Set<string>();
    for (const m of ['still', 'drive', 'turn'] as Motion[]) for (const d of [0.1, 0.3, 1, 12]) for (const w of ['latest', 'stamp', 'now'] as When[]) met({ motion: m, delay: d, when: w }).forEach((x) => seen.add(x));
    expect([...seen].sort()).toEqual(['refused', 'right', 'wrong']);
    expect(met({ motion: 'drive', delay: 0.3, when: 'stamp' })).toEqual(['right']);
    expect(met({ motion: 'turn', delay: 0.3, when: 'latest' })).toEqual(['wrong']);
  });
});
