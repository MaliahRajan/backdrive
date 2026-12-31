import { html, slider } from '../dom';
import { cablePull, travelAfterLoss } from '../logic/saturation-safety';
import { plot } from '../plot';
import { arm } from '../control-arm';
import { at, scene } from '../scene';
import { met, tasks } from '../goals/safety-watchdog';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('sw-t', 'Watchdog timeout (ms)', 0, 500, 20, 0)}${slider('sw-u', 'Last torque (N·m)', 0.1, 0.5, 0.05, 0.3)}
    <div class="draw" id="sw-plot"></div><p class="status" role="status" id="sw-status"></p>`);
  const show = scene(el, $('#sw-plot'));
  const paint = () => {
    const ms = Number($<HTMLInputElement>('#sw-t').value), held = Number($<HTMLInputElement>('#sw-u').value);
    const trace = cablePull(ms / 1000, 1.2, held);
    $('#sw-plot').innerHTML = plot(trace.filter((_, i) => i % 10 === 0).map((p) => [p.t, (p.angle * 180) / Math.PI]), { x: [0, 1.2], y: [0, 600], label: 'Joint angle in degrees; the cable is pulled at 0.2 seconds' });
    show(1.2, (t) => { const p = at(trace, t); return arm(p.angle, undefined, p.tripped ? 'watchdog tripped' : t < 0.2 ? 'cable in' : 'cable out'); });
    const moved = travelAfterLoss(trace);
    const out = $('#sw-status');
    out.textContent = ms === 0
      ? `No watchdog: ${moved.toFixed(0)}° travelled after the cable came out, and still moving.`
      : `${moved.toFixed(1)}° travelled after the cable came out, then the joint stopped.`;
    out.className = `status ${ms === 0 ? 'bad' : moved < 30 ? 'good' : ''}`;
  };
  for (const id of ['sw-t', 'sw-u']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'safety-watchdog', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ ms: read('sw-t'), torque: read('sw-u') }).forEach(pass));
}
