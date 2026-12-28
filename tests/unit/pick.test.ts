import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cycle, graspPoint, joints, leastSqueeze, type Settings } from '../../src/labs/logic/pick';

const out = (file: string) => readFileSync(`lesson-code/pick-place/${file}.out`, 'utf8');
const deg = (r: number) => ((r * 180) / Math.PI).toFixed(1).padStart(7);
const base: Settings = { error: 0, opening: 60, squeeze: 2, accel: 1, box: true, checks: true };

describe('pick and place lab maths matches the lesson programs', () => {
  it('solves the stops', () => {
    for (const [name, x, y] of [['above the box', 0.22, 0.1], ['at the box', 0.22, 0.02], ['above the tray', 0.12, 0.1]] as const) {
      const [t1, t2] = joints(x, y);
      expect(out('01_waypoints.py')).toContain(`${name.padEnd(15)} ${deg(t1)}° ${deg(t2)}°`);
      expect(graspPoint(t1, t2)[0]).toBeCloseTo(x, 9);
    }
  });
  it('runs the same cycles', () => {
    for (const [name, change] of [['all well', {}], ['camera 12 mm out', { error: -12 }], ['no box', { box: false }], ['weak squeeze', { squeeze: 1.5 }], ['no box, no checks', { box: false, checks: false }]] as const) {
      const { log, result } = cycle({ ...base, ...change });
      expect(out('02_machine.py')).toContain(`${name.padEnd(18)} ${result.padEnd(30)} last state ${log.at(-1)}`);
    }
  });
  it('agrees with the simulator about which squeezes carry the box', () => {
    for (const squeeze of [1, 1.5, 2, 4]) expect(out('03_lift.py')).toContain(`squeeze ${squeeze.toFixed(1)} N per jaw: box centre ends at ${squeeze > leastSqueeze(1) ? '11' : ' 2'}`);
  });
});
