import { html, onSeg, seg, slider } from '../dom';
import { jitter, measures, simulatePd } from '../logic/derivative';
import { plot } from '../plot';
import { at, joint, scene } from '../scene';
import { met, tasks } from '../goals/d-term';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('dt-kp', 'Kp (N·m per rad)', 0.5, 12, 0.5, 2)}${slider('dt-kd', 'Kd (N·m per rad/s)', 0, 0.8, 0.01, 0.1)}${slider('dt-tau', 'Filter time constant (ms)', 0, 400, 5, 0)}
    ${seg('dt-on', 'Take the derivative of', [['measurement', 'Measurement'], ['error', 'Error']], 'measurement')}
    <div class="draw" id="dt-plot"></div><p class="status" role="status" id="dt-status"></p>`);
  const show = scene(el, $('#dt-plot'));
  let on: 'error' | 'measurement' = 'measurement';
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const paint = () => {
    const kd = value('dt-kd'), tau = value('dt-tau') / 1000;
    const { trace, asked } = simulatePd({ kp: value('dt-kp'), kd, tau, on, seconds: 2 });
    $('#dt-plot').innerHTML = plot(trace.filter((_, i) => i % 10 === 0).map((p) => [p.t, p.angle]), { x: [0, 2], y: [0, 1], target: 0.5, label: 'Joint angle over two seconds' });
    show(2, (t) => joint(at(trace, t).angle, 0.5, 'dashed: the target'));
    const m = measures(trace);
    const noise = jitter(kd, tau);
    const out = $('#dt-status');
    out.textContent = `Overshoot ${Math.round(m.overshoot)}%. First torque asked for ${asked[0]!.toFixed(1)} N·m. Sensor noise makes the D term jitter by ${noise.toFixed(3)} N·m rms.`;
    out.className = `status ${m.overshoot < 5 && noise < 0.05 && Math.abs(asked[0]!) < 5 ? 'good' : ''}`;
  };
  for (const id of ['dt-kp', 'dt-kd', 'dt-tau']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  onSeg($('#dt-on'), (v) => { on = v as typeof on; paint(); });
  paint();
  const pass = missions(el, 'd-term', tasks);
  onAct(el, () => met({ kp: value('dt-kp'), kd: value('dt-kd'), tau: value('dt-tau'), on }).forEach(pass));
}
