import { html, onSeg, seg } from '../dom';
import { HOME, session, text, type Command } from '../logic/tool-shell';
import { met, tasks } from '../goals/tool-shell';
import { missions, onAct } from '../missions';
import { picture, robot } from '../toolkit-robot';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('tsh-cmd', 'Command', [['pwd', 'pwd'], ['ls', 'ls'], ['cd', 'cd'], ['cat', 'cat'], ['count', 'count warnings'], ['chmod', 'chmod u+x'], ['run', './ (run)'], ['rm', 'rm']], 'pwd')}
    ${seg('tsh-arg', 'Act on', [['', 'nothing'], ['robot', 'robot'], ['logs', 'logs'], ['..', '..'], ['run1.log', 'run1.log'], ['run2.log', 'run2.log'], ['drive.py', 'drive.py'], ['start.sh', 'start.sh'], ['*', '*']], '')}
    <pre id="tsh-term" tabindex="0" aria-label="Terminal"></pre>
    <div class="seg"><button type="button" id="tsh-go">Run</button><button type="button" id="tsh-reset">Fresh files</button></div>
    <p class="status" role="status" id="tsh-status"></p>`);
  let command: Command = 'pwd', arg = '', history: string[] = [];
  const show = picture($('#tsh-term'));
  const paint = () => {
    const { cwd, results, files } = session(history);
    const program = files.includes(`${HOME}/robot/drive.py`);
    show(`<svg viewBox="0 0 320 180" role="img" aria-label="The robot computer is in ${cwd}. drive.py is ${program ? 'on board' : 'deleted'}.">
      <line class="axis" x1="10" x2="310" y1="140" y2="140"/>${robot(110)}
      <rect class="${program ? 'soft' : 'box'}" x="170" y="86" width="130" height="34" rx="6"/><text x="235" y="108" text-anchor="middle">${program ? 'drive.py' : 'no drive.py'}</text>
      <text class="dim" x="160" y="24" text-anchor="middle">you are in ${cwd}</text><text class="dim" x="160" y="166" text-anchor="middle">${program ? 'the program is on the robot' : 'the robot has lost its program'}</text></svg>`);
    const lines = results.slice(-6).map((r) => `$ ${r.line}${r.output ? `\n${r.output}` : ''}`);
    // pwd takes no argument, so none is shown for it.
    $('#tsh-term').textContent = [...lines, `${cwd}$ ${text(command, command === 'pwd' ? '' : arg)}`].join('\n');
    const last = results.at(-1);
    const out = $('#tsh-status');
    out.textContent = !last ? 'Build a command, then press Run.' : last.ok ? `Done. You are in ${cwd}.` : `That failed. You are in ${cwd}.`;
    out.className = `status ${last && !last.ok ? 'bad' : ''}`;
  };
  onSeg($('#tsh-cmd'), (v) => { command = v as Command; paint(); });
  onSeg($('#tsh-arg'), (v) => { arg = v; paint(); });
  $('#tsh-go').addEventListener('click', () => { history = [...history, command === 'pwd' || !arg ? command : `${command} ${arg}`]; paint(); });
  $('#tsh-reset').addEventListener('click', () => { history = []; paint(); });
  paint();
  const pass = missions(el, 'tool-shell', tasks);
  onAct(el, () => met({ history }).forEach(pass));
}
