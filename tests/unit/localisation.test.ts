import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { met } from '../../src/labs/goals/map-localise';
import { START, likelihood, random, run, scanFrom } from '../../src/labs/logic/mcl';

const out = (f: string) => readFileSync(`lesson-code/localisation/${f}.out`, 'utf8');

describe('localisation', () => {
  it('scores poses like the program', () => {
    const scan = scanFrom(START, random(7));
    const [x, y, h] = START;
    for (const pose of [START, [x, y + 20, h], [x, y, h + 0.3], [x + 240, y, h]] as const) expect(out('01_fit.py')).toContain(likelihood([...pose], scan).toFixed(6));
  });
  it('tracks like the program', () => {
    for (const steps of [1, 10, 20, 30, 52]) {
      const r = run('S'.repeat(steps), 500, true);
      const drift = Math.hypot(r.odom[0] - r.truth[0], r.odom[1] - r.truth[1]);
      expect(out('02_track.py')).toContain(`${String(steps).padStart(5)}  ${drift.toFixed(0).padStart(11)} cm  ${r.error!.toFixed(0).padStart(9)} cm`);
    }
  });
  it('has reachable missions, none at the start', () => {
    expect(met({ n: 500, known: false, fresh: 0, history: '' })).toEqual([]);
    expect(met({ n: 3000, known: false, fresh: 0, history: 'S'.repeat(15) })).toContain('global');
    expect(met({ n: 500, known: true, fresh: 0, history: 'S'.repeat(10) + 'K' + 'S'.repeat(5) })).toContain('lost');
    expect(met({ n: 500, known: true, fresh: 0.2, history: 'S'.repeat(10) + 'K' + 'S'.repeat(40) })).toContain('recover');
    // Carried before the filter ever had it: global localisation, not recovery.
    expect(met({ n: 3000, known: false, fresh: 0, history: 'K' + 'S'.repeat(10) })).not.toContain('recover');
  });
});
