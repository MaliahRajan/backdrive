import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { act, fresh, type Action } from '../../src/labs/logic/cpp-container';
import { met, tasks } from '../../src/labs/goals/cpp-container';

const out = (file: string) => readFileSync(`lesson-code/containers/${file}`, 'utf8');
const after = (actions: Action[]) => actions.reduce(act, fresh());

describe('Containers lab matches the lesson models', () => {
  it('keeps a log only in the volume', () => {
    for (const [run, block] of [['run-plain', 'without a volume'], ['run-volume', 'with a volume']] as const) {
      let d = after(['build']);
      const seen: string[] = [];
      for (const n of [1, 2, 3]) {
        d = act(d, run);
        seen.push(`  container ${n} sees ${run === 'run-volume' ? d.volume : d.box!.own} line(s)`);
        d = act(d, 'remove');
      }
      expect(out('03_layers.py.out')).toContain(`${block}\n${seen.join('\n')}`);
    }
  });
  it('shows the Dockerfile on the page as it is on disk', () => {
    expect(readFileSync('src/content/lessons/containers.mdx', 'utf8')).toContain(out('Dockerfile'));
  });
  it('passes no mission at the start and all of them with the buttons', () => {
    expect(met({ actions: [] })).toEqual([]);
    const passed = new Set<string>();
    const walk = (actions: Action[]) => {
      met({ actions }).forEach((id) => passed.add(id));
      if (actions.length < 5) for (const a of ['edit', 'build', 'run-plain', 'run-volume', 'remove'] as const) walk([...actions, a]);
    };
    walk([]);
    expect([...passed].sort()).toEqual(tasks.map((t) => t.id).sort());
  });
});
