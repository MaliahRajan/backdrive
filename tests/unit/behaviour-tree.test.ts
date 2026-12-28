import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { met } from '../../src/labs/goals/map-bt';
import { run } from '../../src/labs/logic/behaviour-tree';

const out = (f: string) => readFileSync(`lesson-code/behaviour-trees/${f}.out`, 'utf8');
const good = { batteryFirst: true, reactive: true, recover: true };

describe('behaviour trees', () => {
  it('ticks like the program', () => {
    const r = run(good, 'TTXTTTTTT');
    r.lines.forEach(({ log, status }, i) => expect(out('02_deliver.py')).toContain(`tick ${i + 1}: ${log.map((l) => l.join(' ')).join(', ')}  -> ${status}`));
  });
  it('compares the trees like the program', () => {
    for (const [name, opts] of [['battery first, reactive', good], ['battery first, memory', { ...good, reactive: false }], ['delivery first', { ...good, batteryFirst: false }]] as const) {
      const w = run(opts, 'TTB' + 'T'.repeat(10)).world;
      expect(out('03_battery.py')).toContain(`${name.padEnd(24)}${String(w.distance).padStart(8)}  ${w.flat ? 'True' : 'False'}`);
    }
  });
  it('has reachable missions, none at the start', () => {
    expect(met({ ...good, events: '' })).toEqual([]);
    expect(met({ ...good, events: 'XTTTTTTTT' })).not.toContain('deliver');
    expect(met({ ...good, events: 'TXTTTTTT' })).toContain('deliver');
    expect(met({ ...good, batteryFirst: false, events: 'TTBTTT' })).toContain('flat');
    expect(met({ ...good, events: 'TTBTTTTTTT' })).toContain('safe');
    expect(met({ ...good, reactive: false, recover: false, events: 'TTTTBTTTT' })).not.toContain('safe');
  });
});
