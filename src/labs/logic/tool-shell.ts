/** A pretend file system for the shell-linux lab. It models a few commands only. */
export type Command = 'pwd' | 'ls' | 'cd' | 'cat' | 'count' | 'chmod' | 'run' | 'rm';
export const HOME = '/home/pi';
const RUN2 = 'INFO run started\nWARNING no echo at step 12\nWARNING no echo at step 21\nWARNING reading unchanged\nINFO stopping';

export interface File { text: string; exec: boolean }
export interface Result { line: string; output: string; ok: boolean; cwd: string }

const start = (): Record<string, File> => ({
  [`${HOME}/robot/drive.py`]: { text: 'print("driving")', exec: false },
  [`${HOME}/robot/start.sh`]: { text: 'echo "motors stay off in this demo"', exec: false },
  [`${HOME}/robot/notes.txt`]: { text: 'charge the battery', exec: false },
  [`${HOME}/robot/logs/run1.log`]: { text: 'INFO run started\nINFO stopping', exec: false },
  [`${HOME}/robot/logs/run2.log`]: { text: RUN2, exec: false },
});
const DIRS = ['/', '/home', HOME, `${HOME}/robot`, `${HOME}/robot/logs`];

export const text = (command: Command, arg: string) => ({
  pwd: 'pwd', ls: `ls ${arg}`.trim(), cd: `cd ${arg}`.trim(), cat: `cat ${arg}`, count: `grep WARNING ${arg} | wc -l`,
  chmod: `chmod u+x ${arg}`, run: `./${arg}`, rm: `rm ${arg}`,
})[command].trim();

/** Runs each "command argument" entry in turn, starting in the home folder. */
export function session(history: string[]) {
  const files = start();
  let cwd = HOME;
  const join = (arg: string) => arg === '..' ? cwd.slice(0, cwd.lastIndexOf('/')) || '/' : `${cwd === '/' ? '' : cwd}/${arg}`;
  const list = (dir: string) => [...new Set([...Object.keys(files), ...DIRS].filter((p) => p !== dir && p.startsWith(dir === '/' ? '/' : `${dir}/`)).map((p) => p.slice(dir === '/' ? 1 : dir.length + 1).split('/')[0]!))].sort();
  const results: Result[] = history.map((entry) => {
    const [command, arg = ''] = entry.split(' ') as [Command, string?];
    let output = '', ok = true;
    const fail = (why: string) => { ok = false; output = why; };
    const path = arg ? join(arg) : '';
    const file = files[path];
    const needArg = () => fail('Choose what the command should act on.');
    if (arg === '*' && command !== 'rm' && command !== 'pwd') fail('This model only supports * with rm.');
    else if (command === 'pwd') output = cwd;
    else if (command === 'ls') {
      const dir = arg ? path : cwd;
      if (DIRS.includes(dir)) output = list(dir).join('  ') || '(empty)';
      else if (files[dir]) output = arg;
      else fail(`ls: ${arg}: No such file or directory`);
    } else if (command === 'cd') {
      if (!arg) cwd = HOME;
      else if (DIRS.includes(path)) cwd = path;
      else fail(file ? `cd: ${arg}: Not a directory` : `cd: ${arg}: No such file or directory`);
    } else if (!arg) needArg();
    else if (command === 'rm' && arg === '*') {
      const here = list(cwd);
      here.forEach((name) => delete files[join(name)]);
      const dirs = here.filter((name) => DIRS.includes(join(name)));
      if (dirs.length) fail(dirs.map((d) => `rm: ${d}: Is a directory`).join('\n'));
    } else if (command === 'chmod' && DIRS.includes(path)) output = '';
    else if (!file) fail(DIRS.includes(path) ? `${arg}: Is a directory` : `${arg}: No such file or directory`);
    else if (command === 'cat') output = file.text;
    else if (command === 'count') output = String(file.text.split('\n').filter((l) => l.includes('WARNING')).length);
    else if (command === 'chmod') file.exec = true;
    else if (command === 'run') {
      if (!file.exec) fail(`./${arg}: Permission denied`);
      else if (arg === 'start.sh') output = 'motors stay off in this demo';
      else fail(`./${arg}: this model only runs start.sh`);
    } else delete files[path];
    return { line: text(command, arg), output, ok, cwd };
  });
  return { cwd, results, files: Object.keys(files) };
}
