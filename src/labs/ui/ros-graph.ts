import { html } from '../dom';
import { run, start, type Command } from '../logic/ros';
import { met, tasks } from '../goals/ros-graph';
import { missions } from '../missions';
import { scene } from '../scene';

const COMMANDS: [Command, string][] = [
  ['source-ros', 'source /opt/ros/lyrical/setup.bash'], ['build', 'colcon build'], ['source-ws', 'source install/setup.bash'],
  ['distance', 'ros2 run wall_bot distance'], ['driver', 'ros2 run wall_bot driver'], ['list', 'ros2 node list'],
  ['new-terminal', 'Open a new terminal'], ['stop-all', 'Stop all nodes'],
];

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="row">${COMMANDS.map(([c, t]) => `<button type="button" class="btn small" data-c="${c}">${t}</button>`).join(' ')}</p>
    <pre id="rg-term" tabindex="0" aria-label="Terminal output"></pre><p class="status" role="status" id="rg-status"></p>`);
  let state = start();
  let log: string[] = [];
  const pass = missions(el, 'ros-graph', tasks);
  const show = scene(el, $('#rg-term'));
  // The computer's light blinks. A part lights up and sends a dot when its node is running.
  const picture = () => {
    const has = (n: string) => state.nodes.includes(n), twin = new Set(state.nodes).size < state.nodes.length;
    const sense = has('/distance'), drive = has('/driver');
    show(3, (t) => `<svg viewBox="0 0 320 180" role="img" aria-label="The wall robot. Distance node ${sense ? 'running' : 'not running'}, driver node ${drive ? 'running' : 'not running'}">
      <line class="axis" x1="10" x2="310" y1="152" y2="152"/><line class="line" x1="296" x2="296" y1="60" y2="152"/>
      <rect class="box" x="40" y="86" width="150" height="46" rx="8"/><circle class="box" cx="70" cy="136" r="16"/><circle class="box" cx="160" cy="136" r="16"/>
      <rect class="${drive ? 'soft' : 'box'}" x="62" y="94" width="66" height="28" rx="4"/><text class="dim" x="95" y="112" text-anchor="middle">computer</text>
      <circle class="${Math.floor(t * 3) % 2 ? 'box' : 'fill-accent'}" cx="140" cy="100" r="4"/>
      <circle class="${sense ? 'fill-accent' : 'box'}" cx="190" cy="100" r="9"/>
      ${sense ? `<line class="line dash" x1="200" y1="100" x2="296" y2="100"/><circle class="fill-accent" cx="${(296 - ((t * 2) % 1) * 96).toFixed(1)}" cy="100" r="4"/>` : ''}
      ${sense && drive ? `<circle class="fill-accent" cx="${(186 - ((t * 2) % 1) * 58).toFixed(1)}" cy="88" r="5"/>` : ''}
      <text class="dim" x="95" y="74" text-anchor="middle">${drive ? '/driver running' : '/driver not running'}</text>
      <text class="dim" x="220" y="54" text-anchor="middle">${sense ? '/distance running' : '/distance not running'}</text>
      <text x="160" y="24" text-anchor="middle">${twin ? 'two nodes share one name' : ''}</text></svg>`);
  };
  const paint = () => {
    picture();
    $('#rg-term').textContent = log.slice(-8).join('\n') || '(nothing typed yet)';
    const out = $('#rg-status');
    out.textContent = `This terminal: ${state.busy ? `busy with ${state.busy}` : state.overlay ? 'ROS and workspace sourced' : state.ros ? 'ROS sourced' : 'nothing sourced'}. Workspace ${state.built ? 'built' : 'not built'}. Nodes running: ${state.nodes.length ? [...state.nodes].sort().join(', ') : 'none'}.`;
    out.className = `status ${state.last === 'ok' ? '' : 'bad'}`;
  };
  el.querySelectorAll<HTMLButtonElement>('button[data-c]').forEach((b) => b.addEventListener('click', () => {
    const c = b.dataset.c as Command;
    const typed = c === 'new-terminal' || c === 'stop-all' ? '' : `$ ${b.textContent}\n`;
    if (c === 'new-terminal') log = [];
    const r = run(state, c);
    state = r.state;
    log.push(typed + r.out);
    paint();
    met(state).forEach(pass);
  }));
  paint();
}
