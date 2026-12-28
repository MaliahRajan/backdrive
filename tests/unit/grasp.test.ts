import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { closes, contactAngles } from '../../src/labs/logic/grasp';

describe('grasp closure lab maths matches the lesson programs', () => {
  it('finds the same angles and verdicts', () => {
    const out = readFileSync('lesson-code/grasp-geometry/01_closure.py.out', 'utf8');
    for (const [taper, hl, hr] of [[0, 0, 0], [0, -10, 10], [0, -20, 20], [10, 0, 0], [20, 0, 0], [30, 0, 0]] as const) {
      const [a, b] = contactAngles(taper, hl, hr);
      const words = [0.3, 0.6].map((mu) => (closes(taper, hl, hr, mu) ? 'holds' : 'slips'));
      expect(out).toContain(`${String(taper).padStart(4)}°  ${String(hl).padStart(4)},${String(hr).padStart(4)}  ${a.toFixed(1).padStart(5)}°, ${b.toFixed(1).padStart(5)}°  ${words[0]}  ${words[1]}`);
    }
  });
  it('treats the edge of the cone as not closed', () => expect(closes(0, -10, 10, 0.5)).toBe(false));
});
