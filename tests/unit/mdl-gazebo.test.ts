import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { met } from '../../src/labs/goals/mdl-gazebo';
import { BOARD, run, THICK, type Sim } from '../../src/labs/logic/mdl-gazebo';

const start: Sim = { task: 'wall', cmd: 'gz', scan: 'ros', clock: false, simTime: false, playing: false, step: 1, rtf: 0.5 };
const good: Sim = { ...start, cmd: 'ros', scan: 'gz', playing: true };
const timed: Sim = { ...good, task: 'timed', clock: true, simTime: true };
const out = (f: string) => readFileSync(`lesson-code/gazebo/${f}.out`, 'utf8');

describe('Gazebo lab', () => {
  it('agrees with the lesson programs about the board and the clock', () => {
    expect([BOARD, THICK]).toEqual([1.5, 0.05]);
    const slow: Sim = { ...timed, clock: false }; // drives on for all 8 s
    expect(run({ ...slow, step: 1 })).toMatchObject({ hit: true, through: false });
    expect(run({ ...slow, step: 100 })).toMatchObject({ hit: true, through: false });
    expect(run({ ...slow, step: 500 }).through).toBe(true);
    expect(out('02_step.py')).toContain('went straight through');
    for (const rtf of [1, 0.5]) {
      const x = run({ ...timed, simTime: false, rtf }).x;
      expect(out('03_clock.py')).toContain(`factor ${rtf.toFixed(1)}: wall clock ${x.toFixed(2)} m`);
    }
  });
  it('shows the same world as the lesson', () => {
    expect(readFileSync('src/content/lessons/gazebo.mdx', 'utf8')).toContain(readFileSync('lesson-code/gazebo/wall_world.sdf', 'utf8').trim());
  });
  it('passes each mission only after a run, and more than one choice', () => {
    expect(met({ history: [] })).toEqual([]);
    expect(met({ history: [start] })).toEqual([]);
    // No single change from the start passes anything.
    const others: Partial<Sim>[] = [{ task: 'timed' }, { cmd: 'ros' }, { scan: 'gz' }, { clock: true }, { simTime: true }, { playing: true }, { step: 500 }, { rtf: 1 }];
    for (const o of others) expect(met({ history: [{ ...start, ...o }] })).toEqual([]);
    expect(met({ history: [good] })).toEqual(['stop']);
    for (const step of [100, 500]) expect(met({ history: [{ ...good, step }] })).toEqual(['stop']);
    expect(met({ history: [{ ...start, cmd: 'ros', playing: true }] })).toEqual(['silent']);
    expect(met({ history: [timed] })).toEqual(['clock']);
    expect(met({ history: [{ ...timed, clock: false, step: 500 }] })).toEqual(['through']);
  });
});
