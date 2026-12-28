import { html, onSeg, seg } from '../dom';
import { session, text, type Command } from '../logic/tool-shell';
import { met, tasks } from '../goals/tool-shell';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('tsh-cmd', 'Command', [['pwd', 'pwd'], ['ls', 'ls'], ['cd', 'cd'], ['cat', 'cat'], ['count', 'count warnings'], ['chmod', 'chmod u+x'], ['run', './ (run)'], ['rm', 'rm']], 'pwd')}
    ${seg('tsh-arg', 'Act on', [['', 'nothing'], ['robot', 'robot'], ['logs', 'logs'], ['..', '..'], ['run1.log', 'run1.log'], ['run2.log', 'run2.log'], ['drive.py', 'drive.py'], ['start.sh', 'start.sh'], ['*', '*']], '')}
    <pre id="tsh-term" tabindex="0" aria-label="Terminal"></pre>
    <div class="seg"><button type="button" id="tsh-go">Run</button><button type="button" id="tsh-reset">Fresh files</button></div>
    <p class="status" role="status" id="tsh-status"></p>`);
  let command: Command = 'pwd', arg = '', history: string[] = [];
  const paint = () => {
    const { cwd, results } = session(history);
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
