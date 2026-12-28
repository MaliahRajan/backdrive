import { html, onSeg, seg } from '../dom';
import { clashes, launch, type Config } from '../logic/ros-launch';
import { met, tasks } from '../goals/ros-s-launch';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('rl-n', 'Name written in the file', [['right', 'stop_distance'], ['wrong', 'stop_distence']], 'right')}
    ${seg('rl-v', 'Value written in the file', [['0.5', '0.5'], ['text', '"0.5" in quotes'], ['whole', '1 (a whole number)']], '0.5')}
    ${seg('rl-s', 'A second robot', [['none', 'One robot'], ['same', 'Second, same names'], ['robot2', 'Second, in robot2']], 'none')}
    ${seg('rl-o', "Second robot's setting", [['0', 'Same setting'], ['1', 'Its own in the launch file: 0.8']], '0')}
    <p class="row"><button type="button" class="btn small" id="rl-go">ros2 launch</button></p>
    <pre id="rl-term" tabindex="0" aria-label="Terminal output"></pre><p class="status" role="status" id="rl-status"></p>`);
  const c: Config = { name: 'right', written: '0.5', second: 'none', own: false };
  const pass = missions(el, 'ros-s-launch', tasks);
  const clear = () => { $('#rl-term').textContent = '(not launched)'; const o = $('#rl-status'); o.textContent = 'Press "ros2 launch".'; o.className = 'status'; };
  const go = () => {
    const p = launch(c);
    $('#rl-term').textContent = p.map((x) => x.alive ? `${x.name}: running${x.stop === undefined ? '' : `, stop_distance = ${x.stop}`}` : `${x.name}: process has died (wrong parameter type)`).join('\n');
    const dead = p.filter((x) => !x.alive).length;
    const out = $('#rl-status');
    out.textContent = `${p.length - dead} of ${p.length} nodes running. ${clashes(p) ? 'Two nodes share a name.' : 'No two nodes share a name.'}`;
    out.className = `status ${dead || clashes(p) ? 'bad' : ''}`;
    met(c).forEach(pass);
  };
  onSeg($('#rl-n'), (v) => { c.name = v as Config['name']; clear(); });
  onSeg($('#rl-v'), (v) => { c.written = v as Config['written']; clear(); });
  onSeg($('#rl-s'), (v) => { c.second = v as Config['second']; clear(); });
  onSeg($('#rl-o'), (v) => { c.own = v === '1'; clear(); });
  $('#rl-go').addEventListener('click', go);
  clear();
}
