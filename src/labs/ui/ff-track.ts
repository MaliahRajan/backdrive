import { html, onSeg, seg, slider } from '../dom';
import { errors, track, type Mode } from '../logic/feedforward';
import { plot } from '../plot';
import { arm } from '../control-arm';
import { at, scene } from '../scene';
import { met, tasks } from '../goals/ff-track';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('ff-mode', 'What the controller adds to feedback', [['feedback', 'Feedback only'], ['gravity', 'Plus gravity'], ['full', 'Plus whole model']], 'full')}
    ${slider('ff-mass', 'Believed mass (kg)', 0, 1, 0.05, 0.5)}${slider('ff-move', 'Move time (s)', 0.4, 2, 0.1, 1)}${slider('ff-kp', 'Kp (N·m per rad)', 2, 20, 1, 5)}
    <p>Error in degrees (planned minus real). The real mass is 0.5 kg.</p><div class="draw" id="ff-plot"></div><p class="status" role="status" id="ff-status"></p>`);
  const show = scene(el, $('#ff-plot'));
  let mode: Mode = 'full';
  const paint = () => {
    const [modelMass, move, kp] = ['ff-mass', 'ff-move', 'ff-kp'].map((id) => Number($<HTMLInputElement>(`#${id}`).value)) as [number, number, number];
    const trace = track({ mode, modelMass, move, kp });
    $('#ff-plot').innerHTML = plot(trace.filter((_, i) => i % 10 === 0).map((p) => [p.t, ((p.goal - p.angle) * 180) / Math.PI]), { x: [0, 2], y: [-35, 35], target: 0, label: 'Tracking error in degrees over two seconds' });
    show(2, (t) => { const p = at(trace, t); return arm(p.angle, p.goal, 'dashed: the plan'); });
    const { worst, final } = errors(trace);
    const out = $('#ff-status');
    out.textContent = `Worst error ${worst.toFixed(1)}°, error at the end ${final.toFixed(1)}°.${mode === 'feedback' ? ' The model is not used, so believed mass has no effect.' : ''}`;
    out.className = `status ${worst < 1 ? 'good' : ''}`;
  };
  onSeg($('#ff-mode'), (v) => { mode = v as Mode; paint(); });
  for (const id of ['ff-mass', 'ff-move', 'ff-kp']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'ff-track', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ mode, mass: read('ff-mass'), move: read('ff-move'), kp: read('ff-kp') }).forEach(pass));
}
