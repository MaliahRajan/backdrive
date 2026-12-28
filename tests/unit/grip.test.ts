import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { leastSqueeze, lift, OBJECTS, suctionForce, type ObjectId } from '../../src/labs/logic/grip';

const out = (file: string) => readFileSync(`lesson-code/grippers/${file}.out`, 'utf8');

describe('gripper lab maths matches the lesson programs', () => {
  it('squeezes', () => {
    for (const mu of [0.3, 0.6, 0.9]) for (const a of [0, 2, 10]) expect(out('01_squeeze.py')).toContain(`${mu.toFixed(1)}      ${String(a).padStart(2)} m/s²       ${leastSqueeze(0.2, mu, a).toFixed(2).padStart(5)} N`);
  });
  it('sucks', () => {
    for (const d of [10, 20, 40]) for (const kpa of [20, 50, 101.3]) {
      expect(out('02_suction.py')).toContain(`cup ${String(d).padStart(2)} mm, difference ${kpa.toFixed(1).padStart(5)} kPa: ${suctionForce(kpa, Math.PI * (d / 2000) ** 2).toFixed(1).padStart(6)} N`);
    }
  });
  it('gives the table of tools and objects', () => {
    for (const object of Object.keys(OBJECTS) as ObjectId[]) {
      const row = (['jaws', 'soft', 'suction'] as const).map((tool) => lift({ object, tool, force: 4, kpa: 50, accel: 2 }).padEnd(8)).join('  ');
      expect(out('03_choose.py')).toContain(`${object.padEnd(6)}  ${row}`.trimEnd());
    }
    expect(lift({ object: 'egg', tool: 'jaws', force: 8, kpa: 50, accel: 2 })).toBe('damaged');
  });
});
