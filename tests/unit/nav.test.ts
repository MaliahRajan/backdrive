import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { met } from '../../src/labs/goals/map-nav';
import { costmap, navigate } from '../../src/labs/logic/nav';

const out = (f: string) => readFileSync(`lesson-code/nav2/${f}.out`, 'utf8');
const base = { radius: 15, inflate: true, box: 'none' as const, recover: true };

describe('toy navigation', () => {
  it('builds the same costmap', () => {
    const costs = costmap(new Set(), 15, true);
    for (let r = 5; r < 12; r++) {
      const row = Array.from({ length: 9 }, (_, i) => costs[r * 24 + 8 + i]!).map((v) => (v >= 253 ? '#' : v ? String(Math.floor(v / 50)) : '.')).join(' ');
      expect(out('01_costmap.py')).toContain(row);
    }
  });
  it('drives like the program', () => {
    for (const box of ['none', 'open'] as const) {
      const t = navigate({ ...base, box });
      expect(out('02_drive.py')).toContain(`box ${box}: ${t.path.length - 1} squares driven`);
      for (const line of t.log) expect(out('02_drive.py')).toContain(line.replace('new path at square (16', 'new path at square (16'));
    }
    for (const radius of [5, 15, 30]) for (const inflate of [false, true]) {
      const t = navigate({ ...base, radius, inflate });
      expect(out('04_settings.py')).toContain(`${String(radius).padStart(6)}  ${(inflate ? 'True' : 'False').padEnd(9)}  ${t.log.at(-1)!.padEnd(18)}${String(t.path.length - 1).padStart(7)}  ${t.scraped ? 'True' : 'False'}`);
    }
    expect(navigate({ ...base, box: 'gone' }).log).toEqual(['no path: clear the costmap', 'goal reached']);
    expect(navigate({ ...base, box: 'doorway' }).log.at(-1)).toBe('goal failed: no path');
  });
  it('has reachable missions, none at the start', () => {
    const on = { active: true, sent: true };
    expect(met({ ...base, active: false, sent: false })).toEqual([]);
    expect(met({ ...base, ...on, box: 'open' })).toContain('detour');
    expect(met({ ...base, ...on, radius: 5, inflate: false })).toContain('scrape');
    expect(met({ ...base, ...on, box: 'gone' })).toContain('ghost');
    expect(met({ ...base, ...on, box: 'gone', recover: false })).not.toContain('ghost');
  });
});
