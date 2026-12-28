import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { run, type Event } from '../../src/labs/logic/tool-fsm';
import { met } from '../../src/labs/goals/tool-fsm';

const out = (f: string) => readFileSync(`lesson-code/state-machines/${f}.out`, 'utf8');

describe('state-machines lab matches the lesson programs', () => {
  it('follows 01_table.py', () => {
    const events: Event[] = ['near', 'start', 'far', 'start', 'near', 'start', 'reset'];
    const lines = run(events).trace.map((t) => `${t.from.padEnd(8)} ${t.event.padEnd(6)} -> ${t.to}`);
    expect(out('01_table.py').trim().split('\n')).toEqual(lines);
  });
  it('times out and recovers as the programs do', () => {
    expect(run(['start', 'quiet']).state).toBe('DRIVING');
    expect(run(['start', 'quiet', 'quiet']).state).toBe('FAULT');
    expect(run(['start', 'quiet', 'far', 'quiet']).state).toBe('DRIVING');
    expect(run(['start', 'quiet', 'quiet', 'start', 'near', 'reset', 'start', 'near']).state).toBe('ARRIVED');
    expect(out('03_machine.py')).toContain('finished in ARRIVED');
  });
  it('passes each mission only when earned', () => {
    const s = { table: 'careful' as const, timeout: true };
    expect(met({ ...s, events: [] })).toEqual([]);
    expect(met({ ...s, events: ['start', 'near'] })).toEqual([]);
    expect(met({ ...s, events: ['start', 'quiet', 'quiet', 'reset', 'start', 'near'] })).toEqual(['recover']);
    expect(met({ ...s, table: 'careless', events: ['start', 'quiet', 'quiet', 'reset'] })).toEqual(['surprise']);
    expect(met({ ...s, timeout: false, events: ['start', 'quiet', 'quiet', 'quiet', 'quiet', 'quiet'] })).toEqual(['blind']);
  });
});
