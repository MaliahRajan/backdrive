import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { session } from '../../src/labs/logic/tool-shell';
import { met } from '../../src/labs/goals/tool-shell';

const out = (f: string) => readFileSync(`lesson-code/shell-linux/${f}.out`, 'utf8');

describe('shell-linux lab behaves like the lesson scripts', () => {
  it('refuses a script without execute permission, then runs it', () => {
    const { results } = session(['cd robot', 'run start.sh', 'chmod start.sh', 'run start.sh']);
    expect(results[1]!.ok).toBe(false);
    expect(results[3]!.output).toBe(out('02_permissions.sh').trim().split('\n').at(-1));
  });
  it('counts matching lines', () => {
    expect(out('03_pipes.sh')).toContain('how many warnings:\n2');
    expect(session(['cd robot', 'cd logs', 'count run2.log']).results[2]!.output).toBe('3');
  });
  it('removes files but not folders with *', () => {
    const { files, results } = session(['cd robot', 'rm *']);
    expect(files.filter((f) => !f.includes('/logs/'))).toEqual([]);
    expect(files).toHaveLength(2);
    expect(results[1]!.output).toContain('Is a directory');
  });
  it('does not pretend that * names nothing', () => {
    for (const entry of ['ls *', 'cat *', 'chmod *', 'count *']) expect(session(['cd robot', entry]).results[1]!.output).toContain('only supports *');
    expect(session(['chmod robot']).results[0]!.ok).toBe(true);
  });
  it('passes each mission only when earned', () => {
    expect(met({ history: [] })).toEqual([]);
    expect(met({ history: ['cd robot', 'cd logs', 'count run2.log'] })).toEqual(['count']);
    expect(met({ history: ['cd robot', 'run start.sh', 'chmod start.sh', 'run start.sh'] })).toEqual(['run']);
    expect(met({ history: ['cd robot', 'chmod start.sh', 'run start.sh'] })).toEqual([]);
    expect(met({ history: ['cd robot', 'rm *'] })).toEqual(['lose']);
    expect(met({ history: ['cd robot', 'rm drive.py'] })).toEqual([]);
  });
});
