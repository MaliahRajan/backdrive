import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { repo, type Action } from '../../src/labs/logic/tool-git';
import { met } from '../../src/labs/goals/tool-git';

const out = (f: string) => readFileSync(`lesson-code/git-basics/${f}.out`, 'utf8');

describe('git-basics lab behaves like the lesson scripts', () => {
  it('restores and reverts like 04_undo.sh', () => {
    expect(repo(['set90', 'restore']).working).toBe(20);
    const r = repo(['set90', 'add', 'commit', 'revert']);
    expect([r.working, r.commits.length]).toEqual([20, 3]);
    expect(out('04_undo.sh')).toContain('Revert "Drive at 90 cm/s"');
  });
  it('commits only what is staged', () => {
    expect(repo(['set35', 'commit']).commits).toHaveLength(1);
    expect(repo(['set35', 'add', 'set90', 'commit']).commits[1]!.speed).toBe(35);
  });
  it('stops at a conflict like 03_conflict.sh', () => {
    const h: Action[] = ['branch', 'set35', 'add', 'commit', 'main', 'set90', 'add', 'commit', 'merge'];
    expect(repo(h).note).toContain('Conflict');
    expect(repo(h).working).toBe(90);
    expect(out('03_conflict.sh')).toContain('merge stopped: conflict');
  });
  it('passes each mission only when earned', () => {
    expect(met({ history: [] })).toEqual([]);
    expect(met({ history: ['set35', 'restore'] })).toEqual(['lose']);
    expect(met({ history: ['set90', 'add', 'commit', 'revert'] })).toEqual(['undo']);
    expect(met({ history: ['branch', 'set35', 'add', 'commit', 'main', 'merge'] })).toEqual(['merge']);
    expect(met({ history: ['branch', 'main', 'merge'] })).toEqual([]);
    expect(met({ history: ['set35', 'add', 'commit', 'branch', 'set20', 'add', 'commit', 'main', 'merge'] })).toEqual(['merge']);
  });
});
