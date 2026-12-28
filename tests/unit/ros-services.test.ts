import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cancel, idle, send, step, type Job, type Run } from '../../src/labs/logic/ros-services';
import { met } from '../../src/labs/goals/ros-s-action';

const base: Job = { kind: 'action', acceptsCancel: true, threads: 'many', obstacle: false };
function go(job: Job, askAt = 0): Run {
  let r = send(job);
  while (r.status === 'running') {
    r = step(job, r);
    if (r.t === askAt) r = cancel(job, r);
  }
  return r;
}

describe('the services and actions model', () => {
  it('ends the three cases as the Python program does', () => {
    const out = readFileSync('lesson-code/ros2-services-actions/02_action.py.out', 'utf8');
    const want = [...out.matchAll(/result: (\w+) at t=(\d+) s, ([\d.]+) m/g)].map((m) => [m[1]!.toLowerCase(), Number(m[2]), Number(m[3])]);
    const jobs = [base, { ...base, acceptsCancel: false }, { ...base, threads: 'one' as const }];
    expect(jobs.map((j) => go(j, 3)).map((r) => [r.status, r.t, r.pos])).toEqual(want);
  });
  it('passes no mission at the start and each with the controls', () => {
    expect(met({ ...base, ...idle() })).toEqual([]);
    expect(met({ ...base, ...go(base) })).toEqual([]);
    expect(met({ ...base, ...go(base, 3) })).toEqual(['stopped']);
    expect(met({ ...base, ...cancel(base, send(base)) })).toEqual([]);
    const service: Job = { ...base, kind: 'service' };
    expect(met({ ...service, ...go(service, 3) })).toEqual(['ignored']);
    const blocked = { ...base, obstacle: true };
    expect(met({ ...blocked, ...go(blocked) })).toEqual(['aborted']);
  });
});
