import { html, slider } from '../dom';
import { balance, eigenvalues, isStable, type Eigen } from '../logic/state-space';
import { plot } from '../plot';
import { arm } from '../control-arm';
import { at, scene } from '../scene';

const show = (v: Eigen) => `${v.re.toFixed(1)}${v.im ? ` ${v.im < 0 ? '−' : '+'} ${Math.abs(v.im).toFixed(1)}j` : ''}`;
import { met, tasks } from '../goals/state-space-gains';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ss-k1', 'k1, angle gain (N·m per rad)', 0, 10, 0.1, 3)}${slider('ss-k2', 'k2, speed gain (N·m·s per rad)', 0, 1, 0.01, 0.35)}${slider('ss-lim', 'Torque limit (N·m)', 0.2, 2, 0.1, 2)}
    <div class="draw" id="ss-plot"></div><p class="status" role="status" id="ss-status"></p>`);
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const moving = scene(el, $('#ss-plot'));
  const paint = () => {
    const k1 = value('ss-k1'), k2 = value('ss-k2');
    const values = eigenvalues(k1, k2);
    const run = balance(k1, k2, 10, value('ss-lim'));
    $('#ss-plot').innerHTML = plot(run.trace.filter((_, i) => i % 50 === 0).map((p) => [p.t, p.angle]), { x: [0, 2], y: [-20, 20], target: 0, label: 'Angle from upright in degrees over two seconds, starting at 10 degrees' });
    // The run is measured from upright, so a positive lean is drawn to the right of straight up.
    moving(2, (t) => arm(Math.PI / 2 - (at(run.trace, t).angle * Math.PI) / 180, Math.PI / 2, 'dashed: upright'));
    const out = $('#ss-status');
    const verdict = run.fell ? 'The arm fell over.' : isStable(values) ? `Stable. Peak torque ${run.peak.toFixed(2)} N·m.` : 'Not stable: it does not settle upright.';
    out.textContent = `Eigenvalues ${values.map(show).join(' and ')}. ${verdict}`;
    out.className = `status ${!run.fell && isStable(values) ? 'good' : ''}`;
  };
  for (const id of ['ss-k1', 'ss-k2', 'ss-lim']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'state-space-gains', tasks);
  onAct(el, () => met({ k1: value('ss-k1'), k2: value('ss-k2'), limit: value('ss-lim') }).forEach(pass));
}
