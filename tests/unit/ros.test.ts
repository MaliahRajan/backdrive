import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compatible, deliver, qosDefaults, run, start, type Command, type Qos, type Shell } from '../../src/labs/logic/ros';
import { met as graphMet } from '../../src/labs/goals/ros-graph';
import { met as qosMet } from '../../src/labs/goals/ros-qos';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const type = (...cs: Command[]) => cs.reduce<Shell>((s, c) => run(s, c).state, start());

describe('the ROS 2 lab models', () => {
  it('needs both setup files before it finds the package', () => {
    expect(run(start(), 'list').out).toBe('ros2: command not found');
    expect(run(type('source-ros', 'build'), 'distance').out).toBe("Package 'wall_bot' not found");
    const both = type('source-ros', 'build', 'source-ws', 'distance', 'new-terminal', 'source-ws', 'driver');
    expect(both.nodes).toEqual(['/distance', '/driver']);
    expect(run(both, 'new-terminal').state.ros).toBe(false);
  });
  it('passes each graph mission only after the right commands', () => {
    expect(graphMet(start())).toEqual([]);
    expect(graphMet(type('source-ros', 'distance'))).toEqual([]);
    expect(graphMet(type('source-ros', 'build', 'distance'))).toEqual(['missing']);
    expect(graphMet(type('source-ros', 'build', 'source-ws', 'distance', 'new-terminal', 'source-ws', 'driver'))).toEqual(['both']);
    expect(graphMet(type('source-ros', 'build', 'source-ws', 'distance', 'new-terminal', 'source-ws', 'distance'))).toEqual(['twin']);
  });
  it('matches the queue program', () => {
    for (const line of out('ros2-topics/02_queue.py').trim().split('\n')) {
      const [, depth, list] = line.match(/depth +(\d+).*\[(.*)\]/)!;
      expect(deliver({ ...qosDefaults, busy: 250, subDepth: Number(depth) }).handled).toEqual(list!.split(', ').map(Number));
    }
  });
  it('matches the compatibility program', () => {
    const rows = out('ros2-topics/03_qos.py').split('\n').filter((l) => /(yes|NO)$/.test(l));
    const names = ['reliable', 'best effort', 'transient local', 'volatile'];
    expect(rows).toHaveLength(8);
    for (const row of rows) {
      const [pub, sub] = names.flatMap((n) => [...row.matchAll(new RegExp(n, 'g'))].map((m) => [m.index, n] as const)).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
      const q: Qos = { ...qosDefaults, pubReliable: pub !== 'best effort', subReliable: sub !== 'best effort', pubLatched: pub === 'transient local', subLatched: sub === 'transient local' };
      expect(compatible(q)).toBe(row.endsWith('yes'));
    }
  });
  it('passes no QoS mission at the start, and each with the controls', () => {
    expect(qosMet(qosDefaults)).toEqual([]);
    expect(deliver(qosDefaults).handled).toHaveLength(20);
    expect(qosMet({ ...qosDefaults, pubReliable: false })).toEqual([]);
    expect(qosMet({ ...qosDefaults, subLatched: true })).toEqual([]);
    expect(qosMet({ ...qosDefaults, pubReliable: false, pubLatched: true, subLatched: true })).toEqual(['silent']);
    for (const busy of [50, 100, 150, 200, 250, 300, 350, 400]) expect(qosMet({ ...qosDefaults, busy })).toEqual([]);
    expect(qosMet({ ...qosDefaults, late: true, pubLatched: true, subLatched: true })).toEqual(['latched']);
    expect(qosMet({ ...qosDefaults, busy: 150, subDepth: 1 })).toEqual(['overflow']);
  });
});
