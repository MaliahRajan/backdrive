import { arm } from '../control-arm';
import { html, onSeg, seg } from '../dom';
import { fit, miss, motion, TRUE, type Motion } from '../logic/eom-sysid';
import { met, tasks, type Study } from '../goals/eom-sysid';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('eos-motion', 'Motion to record', [['turn', 'Steady turning'], ['slow', 'One slow swing'], ['rich', 'Lively: two swings at once']], 'slow')}
    ${seg('eos-w', 'Half-width for speed and acceleration', [['1', '5 ms'], ['2', '10 ms'], ['5', '25 ms'], ['10', '50 ms'], ['20', '100 ms']], '5')}
    <button class="btn small dark" type="button" id="eos-fit">Record and fit</button>
    <button class="btn small dark" type="button" id="eos-test">Test on a new motion</button>
    <div class="draw" id="eos-view"></div><p class="status" role="status" id="eos-status"></p>`);
  let name: Motion = 'slow', w = 5, fitted = false, richSeen = false;
  const paint = () => {
    const found = fitted ? fit(name, w) : null;
    const X = (t: number) => 40 + t * 62, Y = (q: number) => 75 - q * 20;
    const wrap = (q: number) => (name === 'turn' ? Math.atan2(Math.sin(q), Math.cos(q)) : q);
    const dots = Array.from({ length: 401 }, (_, i) => i * 0.02).map((t) => `<circle class="fill-accent" cx="${X(t).toFixed(1)}" cy="${Y(wrap(motion(name, t)[0])).toFixed(1)}" r="1.5"/>`).join('');
    const labels = ['J, inertia', 'b, viscous', 'c, dry', 'g, gravity'];
    $('#eos-view').innerHTML = `<svg viewBox="0 0 580 290" role="img" aria-label="Angle against time for the chosen motion${found ? ', and the four fitted numbers beside the true ones' : ''}">
      <line class="axis" x1="40" x2="540" y1="75" y2="75"/><text class="dim" x="40" y="14">recorded angle, 8 seconds</text>${dots}
      <text class="dim" x="40" y="170">number</text><text class="dim" x="240" y="170">true</text><text class="dim" x="340" y="170">fitted</text><text class="dim" x="450" y="170">error</text>
      ${labels.map((l, i) => `<text x="40" y="${196 + i * 24}">${l}</text><text x="240" y="${196 + i * 24}">${TRUE[i]!.toFixed(3)}</text><text x="340" y="${196 + i * 24}">${found ? (Math.abs(found[i]!) < 0.0005 ? 0 : found[i]!).toFixed(3) : '?'}</text><text x="450" y="${196 + i * 24}">${found ? `${Math.round(100 * (found[i]! / TRUE[i]! - 1)) || 0}%` : ''}</text>`).join('')}</svg>`;
  };
  // The joint making the chosen motion, over the same eight seconds as the chart.
  const picture = scene(el, $('#eos-view'));
  const move = () => picture(8, (t) => arm(motion(name, t)[0], undefined, 'the joint being recorded'));
  const status = $('#eos-status');
  const stale = () => { fitted = false; paint(); status.textContent = 'Press Record and fit.'; };
  onSeg($('#eos-motion'), (v) => { name = v as Motion; stale(); move(); });
  onSeg($('#eos-w'), (v) => { w = Number(v); stale(); });
  stale();
  move();
  const pass = missions(el, 'eom-sysid', tasks);
  const state = (tested: boolean): Study => ({ motion: name, w, fitted, tested, richSeen });
  $('#eos-fit').addEventListener('click', () => {
    fitted = true;
    if (name === 'rich') richSeen = true;
    paint();
    status.textContent = `Fitted. On its own recording the torque miss is ${miss(fit(name, w), name, w).toFixed(4)} N·m (root mean square).`;
    met(state(false)).forEach(pass);
  });
  $('#eos-test').addEventListener('click', () => {
    if (!fitted) { status.textContent = 'Record and fit first.'; return; }
    const p = fit(name, w);
    status.textContent = `Own recording: ${miss(p, name, w).toFixed(4)} N·m. New motion, recorded with a 50 ms half-width: ${miss(p, 'new').toFixed(4)} N·m.`;
    met(state(true)).forEach(pass);
  });
}
