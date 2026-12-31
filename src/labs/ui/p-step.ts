import { html, slider } from '../dom';
import { dampingRatio, overshoot, simulate } from '../logic/control';
import { plot } from '../plot';
import { at, joint, scene } from '../scene';
import { met, tasks } from '../goals/p-step';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ps-kp', 'Kp (N·m per rad)', 0.5, 12, 0.5, 2)}${slider('ps-b', 'Friction b (N·m per rad/s)', 0.01, 0.8, 0.01, 0.05)}
    <div class="draw" id="ps-plot"></div><p class="status" role="status" id="ps-status"></p>`);
  const show = scene(el, $('#ps-plot'));
  const paint = () => {
    const kp = Number($<HTMLInputElement>('#ps-kp').value), friction = Number($<HTMLInputElement>('#ps-b').value);
    const trace = simulate({ kp, friction, target: 0.5, seconds: 2 });
    $('#ps-plot').innerHTML = plot(trace.filter((_, i) => i % 10 === 0).map((p) => [p.t, p.angle]), { x: [0, 2], y: [0, 1], target: 0.5, label: 'Joint angle over two seconds' });
    show(2, (t) => joint(at(trace, t).angle, 0.5, 'dashed: the target'));
    const over = overshoot(trace, 0.5);
    const out = $('#ps-status');
    out.textContent = `Overshoot ${Math.round(over * 100)}%, damping ratio ${dampingRatio(kp, friction).toFixed(2)}.`;
    out.className = `status ${over < 0.05 ? 'good' : ''}`;
  };
  for (const id of ['ps-kp', 'ps-b']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'p-step', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ kp: read('ps-kp'), friction: read('ps-b') }).forEach(pass));
}
