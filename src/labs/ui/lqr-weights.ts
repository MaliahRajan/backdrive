import { html, slider } from '../dom';
import { lqrGain, runGain } from '../logic/lqr';
import { plot } from '../plot';
import { at, joint, scene } from '../scene';
import { met, tasks } from '../goals/lqr-weights';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const ids = ['lqr-angle', 'lqr-speed', 'lqr-torque'] as const;
  const $ = html(el, `${slider(ids[0], 'Acceptable angle error (rad)', 0.02, 0.5, 0.01, 0.1)}${slider(ids[1], 'Acceptable speed (rad per s)', 0.5, 10, 0.5, 2)}${slider(ids[2], 'Acceptable torque (N·m)', 0.2, 5, 0.1, 1)}
    <div class="draw" id="lqr-plot"></div><p class="status" role="status" id="lqr-status"></p>`);
  const show = scene(el, $('#lqr-plot'));
  const paint = () => {
    const [angle, speed, torque] = ids.map((id) => Number($<HTMLInputElement>(`#${id}`).value)) as [number, number, number];
    const k = lqrGain(angle, speed, torque);
    const trace = runGain(k, { seconds: 2 });
    $('#lqr-plot').innerHTML = plot(trace.filter((_, i) => i % 10 === 0).map((p) => [p.t, p.error + 0.5]), { x: [0, 2], y: [0, 0.8], target: 0.5, label: 'Joint angle in radians over two seconds' });
    show(2, (t) => joint(at(trace, t).error + 0.5, 0.5, 'dashed: the target'));
    const peak = Math.max(...trace.map((p) => Math.abs(p.torque)));
    const out = $('#lqr-status');
    out.textContent = `Gain: ${k[0].toFixed(2)} on angle error, ${k[1].toFixed(2)} on speed. Peak torque ${peak.toFixed(2)} N·m${peak > torque ? ', above the torque you called acceptable' : ''}.`;
    out.className = 'status';
  };
  for (const id of ids) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'lqr-weights', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ angle: read(ids[0]), speed: read(ids[1]), torque: read(ids[2]) }).forEach(pass));
}
