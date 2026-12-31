import { html, onSeg, seg } from '../dom';
import { clashes, launch, type Config, type Proc } from '../logic/ros-launch';
import { met, tasks } from '../goals/ros-s-launch';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('rl-n', 'Name written in the file', [['right', 'stop_distance'], ['wrong', 'stop_distence']], 'right')}
    ${seg('rl-v', 'Value written in the file', [['0.5', '0.5'], ['text', '"0.5" in quotes'], ['whole', '1 (a whole number)']], '0.5')}
    ${seg('rl-s', 'A second robot', [['none', 'One robot'], ['same', 'Second, same names'], ['robot2', 'Second, in robot2']], 'none')}
    ${seg('rl-o', "Second robot's setting", [['0', 'Same setting'], ['1', 'Its own in the launch file: 0.8']], '0')}
    <p class="row"><button type="button" class="btn small" id="rl-go">ros2 launch</button></p>
    <pre id="rl-term" tabindex="0" aria-label="Terminal output"></pre><p class="status" role="status" id="rl-status"></p>`);
  const c: Config = { name: 'right', written: '0.5', second: 'none', own: false };
  const pass = missions(el, 'ros-s-launch', tasks);
  const show = scene(el, $('#rl-term'));
  // Each robot starts 1.2 m from the wall and drives at 0.20 m/s until its stop distance.
  const picture = (procs: Proc[] | null) => {
    const drivers = procs ? procs.filter((p) => p.name.endsWith('driver')) : [];
    const clash = procs !== null && clashes(procs);
    show(5, (t) => {
      const lanes = (drivers.length ? drivers : [undefined]).map((d, i) => {
        const gap = d?.alive ? Math.max(d.stop!, 1.2 - 0.2 * t) : 1.2, x = 290 - gap * 200, y = 70 + i * 74;
        const note = !d ? `waiting to be launched ${Math.floor(t * 2) % 2 ? '.' : ''}` : !d.alive ? `${d.name} died: no commands` : `${d.name}: ${gap.toFixed(2)} m, stops at ${d.stop!.toFixed(2)}`;
        return `<line class="axis" x1="10" x2="292" y1="${y + 16}" y2="${y + 16}"/><line class="line" x1="292" x2="292" y1="${y - 24}" y2="${y + 16}"/>
          <rect class="${d?.alive ? 'soft' : 'box'}" x="${(x - 40).toFixed(1)}" y="${y - 12}" width="40" height="18" rx="4"/><circle class="box" cx="${(x - 30).toFixed(1)}" cy="${y + 9}" r="7"/><circle class="box" cx="${(x - 10).toFixed(1)}" cy="${y + 9}" r="7"/>
          <text class="dim" x="10" y="${y - 30}">${note}</text>`;
      }).join('');
      return `<svg viewBox="0 0 320 180" role="img" aria-label="${procs ? `${drivers.filter((d) => d.alive).length} of ${drivers.length} robots driving towards a wall` : 'A robot waiting 1.2 metres from a wall'}">${lanes}
        ${clash ? '<text x="160" y="176" text-anchor="middle">same names: each driver hears both sensors</text>' : ''}</svg>`;
    });
  };
  const clear = () => { $('#rl-term').textContent = '(not launched)'; const o = $('#rl-status'); o.textContent = 'Press "ros2 launch".'; o.className = 'status'; picture(null); };
  const go = () => {
    const p = launch(c);
    $('#rl-term').textContent = p.map((x) => x.alive ? `${x.name}: running${x.stop === undefined ? '' : `, stop_distance = ${x.stop}`}` : `${x.name}: process has died (wrong parameter type)`).join('\n');
    const dead = p.filter((x) => !x.alive).length;
    const out = $('#rl-status');
    out.textContent = `${p.length - dead} of ${p.length} nodes running. ${clashes(p) ? 'Two nodes share a name.' : 'No two nodes share a name.'}`;
    out.className = `status ${dead || clashes(p) ? 'bad' : ''}`;
    picture(p);
    met(c).forEach(pass);
  };
  onSeg($('#rl-n'), (v) => { c.name = v as Config['name']; clear(); });
  onSeg($('#rl-v'), (v) => { c.written = v as Config['written']; clear(); });
  onSeg($('#rl-s'), (v) => { c.second = v as Config['second']; clear(); });
  onSeg($('#rl-o'), (v) => { c.own = v === '1'; clear(); });
  $('#rl-go').addEventListener('click', go);
  clear();
}
