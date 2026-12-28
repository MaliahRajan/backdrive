import { html, onSeg, seg } from '../dom';
import { BOARD, run, type Sim } from '../logic/mdl-gazebo';
import { met, tasks } from '../goals/mdl-gazebo';
import { missions, onAct } from '../missions';

const ways: [string, string][] = [['ros', 'ROS to Gazebo'], ['gz', 'Gazebo to ROS'], ['off', 'No bridge']];

export default function mount(el: HTMLElement) {
  const sim: Sim = { task: 'wall', cmd: 'gz', scan: 'ros', clock: false, simTime: false, playing: false, step: 1, rtf: 0.5 };
  const history: Sim[] = [];
  const row = (title: string, id: string, options: [string, string][], selected: string) => `<p class="label">${title}</p>${seg(id, title, options, selected)}`;
  const $ = html(el, `
    ${row('The driver node', 'mdlg-task', [['wall', 'Stop at the board'], ['timed', 'Drive for 4 s']], 'wall')}
    ${row('Bridge for /cmd_vel', 'mdlg-cmd', ways, 'gz')}
    ${row('Bridge for the distance reading', 'mdlg-scan', ways, 'ros')}
    ${row('Bridge for /clock', 'mdlg-clock', [['1', 'Bridged'], ['0', 'No clock bridge']], '0')}
    ${row('use_sim_time on the node', 'mdlg-time', [['1', 'True'], ['0', 'False']], '0')}
    ${row('The world', 'mdlg-play', [['1', 'Playing'], ['0', 'Paused']], '0')}
    ${row('Simulator step', 'mdlg-step', [['1', '1 ms'], ['100', '100 ms'], ['500', '500 ms']], '1')}
    ${row('Speed of this computer', 'mdlg-rtf', [['1', 'Real time'], ['0.5', 'Half speed']], '0.5')}
    <p><button type="button" class="btn small dark" id="mdlg-go">Run 8 simulated seconds</button></p>
    <div class="draw" id="mdlg-view"></div>
    <p class="status" role="status" id="mdlg-status">Set it up, then run it.</p>`);
  const draw = (x: number, label: string) => {
    const X = (m: number) => 60 + m * 250;
    $('#mdlg-view').innerHTML = `<svg viewBox="0 0 560 120" role="img" aria-label="${label}">
      <line class="axis" x1="10" x2="550" y1="90" y2="90"/>
      <rect class="box" x="${X(BOARD)}" y="30" width="13" height="60" rx="2"/><text class="dim" x="${X(BOARD) + 6}" y="22" text-anchor="middle">board</text>
      <rect class="soft" x="${X(x) - 46}" y="50" width="46" height="28" rx="5"/><circle class="box" cx="${X(x) - 35}" cy="81" r="8"/><circle class="box" cx="${X(x) - 11}" cy="81" r="8"/>
      <text class="dim" x="10" y="112">start</text><text class="dim" x="${X(BOARD)}" y="112" text-anchor="middle">1.50 m</text></svg>`;
  };
  const changed = () => {
    draw(0, 'The robot at the start');
    const out = $('#mdlg-status');
    out.textContent = 'Changed. Run it again.';
    out.className = 'status';
  };
  onSeg($('#mdlg-task'), (v) => { sim.task = v as Sim['task']; changed(); });
  onSeg($('#mdlg-cmd'), (v) => { sim.cmd = v as Sim['cmd']; changed(); });
  onSeg($('#mdlg-scan'), (v) => { sim.scan = v as Sim['scan']; changed(); });
  onSeg($('#mdlg-clock'), (v) => { sim.clock = v === '1'; changed(); });
  onSeg($('#mdlg-time'), (v) => { sim.simTime = v === '1'; changed(); });
  onSeg($('#mdlg-play'), (v) => { sim.playing = v === '1'; changed(); });
  onSeg($('#mdlg-step'), (v) => { sim.step = Number(v); changed(); });
  onSeg($('#mdlg-rtf'), (v) => { sim.rtf = Number(v); changed(); });
  $('#mdlg-go').addEventListener('click', () => {
    history.push({ ...sim });
    const r = run(sim);
    const words = r.through ? `The robot went through the board and is at ${r.x.toFixed(2)} m.`
      : r.hit ? 'The robot drove into the board and is pushing against it.'
      : !sim.playing ? 'The world is paused. No simulated time passed and nothing moved.'
      : !r.moved ? 'The robot did not move.'
      : `The robot travelled ${r.x.toFixed(2)} m and ended ${((BOARD - r.x) * 100).toFixed(0)} cm from the board.`;
    draw(Math.min(r.x, 2), words);
    const out = $('#mdlg-status');
    out.textContent = words;
    out.className = `status ${r.moved && !r.hit && !r.through ? 'good' : 'bad'}`;
  });
  draw(0, 'The robot at the start');
  const pass = missions(el, 'mdl-gazebo', tasks);
  onAct(el, () => met({ history }).forEach(pass));
}
