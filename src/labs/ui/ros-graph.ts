import { html } from '../dom';
import { run, start, type Command } from '../logic/ros';
import { met, tasks } from '../goals/ros-graph';
import { missions } from '../missions';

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
  const paint = () => {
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
