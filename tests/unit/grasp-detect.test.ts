import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nudged, propose, scoreGrasp } from '../../src/labs/logic/grasp-detect';

const out = (file: string) => readFileSync(`lesson-code/grasp-detection/${file}.out`, 'utf8');

describe('grasp detection lab maths matches the lesson programs', () => {
  it('scores single grasps', () => {
    for (const [x, y, angle, width] of [[30, 65, 0, 40], [30, 85, 0, 40], [65, 30, 90, 40], [30, 65, 20, 40], [30, 65, 40, 40], [30, 65, 0, 10], [55, 70, 0, 40], [50, 30, 0, 20], [72, 67, 0, 40], [40, 45, 0, 40]] as const) {
      const { verdict, score, name } = scoreGrasp({ x, y, angle, width });
      expect(out('01_score.py')).toContain(`(${x}, ${y}, ${angle}, ${width})`.padEnd(18) + ` ${verdict.padEnd(23)} ${score.toFixed(2)} ${name ?? ''}`.trimEnd());
    }
  });
  it('nudges', () => {
    for (const [x, y, angle] of [[30, 65, 0], [30, 85, 0], [30, 65, 20], [25, 45, 0]] as const) {
      expect(out('02_robust.py')).toContain(`(${x}, ${y}) at ${String(angle).padStart(2)} deg: own score ${scoreGrasp({ x, y, angle, width: 40 }).score.toFixed(2)}, ${nudged({ x, y, angle, width: 40 })} of 27`);
    }
  });
  it('searches and recommends only robust grasps first', () => {
    const { counts, kept } = propose();
    for (const [verdict, n] of Object.entries(counts)) expect(out('03_propose.py')).toContain(`  ${verdict.padEnd(23)} ${n}`);
    for (const g of kept) expect(out('03_propose.py')).toContain(`${g.held} of 27, score ${g.score.toFixed(2)} at x=${String(g.x).padStart(2)} y=${String(g.y).padStart(2)} angle=${String(g.angle).padStart(3)} on ${g.name}`);
    expect(kept[0]!.held).toBe(27);
  });
});
