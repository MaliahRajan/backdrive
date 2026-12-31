import { html, onSeg, seg, slider } from '../dom';
import { simulate, type AntiWindup } from '../logic/integral';
import { plot } from '../plot';
import { at, joint, scene } from '../scene';
import { met, tasks } from '../goals/i-windup';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('iw-mode', 'Anti-windup method', [['none', 'None'], ['clamp', 'Clamp I term'], ['freeze', 'Freeze']], 'none')}
    ${slider('iw-held', 'Held for (s)', 0.5, 4, 0.5, 3)}${slider('iw-max', 'Torque limit (N·m)', 1.2, 5, 0.1, 2)}
    <div class="draw" id="iw-plot"></div><p class="status" role="status" id="iw-status"></p>`);
  const show = scene(el, $('#iw-plot'));
  let mode: AntiWindup = 'none';
  const paint = () => {
    const held = Number($<HTMLInputElement>('#iw-held').value), limit = Number($<HTMLInputElement>('#iw-max').value);
    const trace = simulate({ kp: 5, ki: 4, seconds: 9, held, limit, mode, block: -Math.PI / 6 });
    $('#iw-plot').innerHTML = plot(trace.filter((_, i) => i % 20 === 0).map((p) => [p.t, (p.angle * 180) / Math.PI]), { x: [0, 9], y: [-60, 150], target: 0, label: 'Arm angle in degrees, held below level and then released' });
    show(9, (t) => joint(at(trace, t).angle, 0, t < held ? 'held down' : 'let go'));
    const stored = trace[Math.round(held / 0.0005) - 1]!.iTorque;
    const peak = (Math.max(...trace.map((p) => p.angle)) * 180) / Math.PI;
    const out = $('#iw-status');
    out.textContent = `I term at release ${stored.toFixed(2)} N·m. ${peak < 0.05 ? 'The arm does not go above level.' : `Highest point ${peak.toFixed(1)}° above level.`}`;
    out.className = `status ${peak > 45 ? 'bad' : peak < 10 ? 'good' : ''}`;
  };
  onSeg($('#iw-mode'), (v) => { mode = v as AntiWindup; paint(); });
  for (const id of ['iw-held', 'iw-max']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'i-windup', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ mode, held: read('iw-held'), limit: read('iw-max') }).forEach(pass));
}
