import { html, slider } from '../dom';
import { speedByCounting } from '../logic/encoders';
import { plot } from '../plot';
import { met, tasks } from '../goals/enc-speed';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('es-speed', 'True speed (rad/s)', 0.1, 3, 0.1, 0.5)}${slider('es-window', 'Window (ms)', 1, 50, 1, 1)}
    <div class="draw" id="es-plot"></div><p class="status" role="status" id="es-status"></p>`);
  const paint = () => {
    const speed = Number($<HTMLInputElement>('#es-speed').value), period = Number($<HTMLInputElement>('#es-window').value) / 1000;
    const values = speedByCounting(period, Math.ceil(0.2 / period), speed, 2000);
    const points = values.flatMap((v, i): [number, number][] => [[i * period, v], [Math.min((i + 1) * period, 0.2), v]]).filter(([t]) => t <= 0.2);
    $('#es-plot').innerHTML = plot(points, { x: [0, 0.2], y: [0, 7], target: speed, label: 'Speed estimated from counts over 0.2 seconds, with the true speed dashed' });
    const step = (2 * Math.PI) / (2000 * period);
    const out = $('#es-status');
    out.textContent = `2000 counts per turn. One count is ${step.toFixed(2)} rad/s. Readings from ${Math.min(...values).toFixed(2)} to ${Math.max(...values).toFixed(2)} rad/s.`;
    out.className = `status ${step < 0.1 * speed ? 'good' : ''}`;
  };
  for (const id of ['es-speed', 'es-window']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'enc-speed', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ speed: read('es-speed'), ms: read('es-window') }).forEach(pass));
}
