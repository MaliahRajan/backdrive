import { html, slider } from '../dom';
import { speedByCounting } from '../logic/encoders';
import { plot } from '../plot';
import { scene } from '../scene';
import { met, tasks } from '../goals/enc-speed';
import { missions, onAct } from '../missions';

/** The disc and, below it, its edge magnified so that each mark is one count. `t` is real time. */
function disc(speed: number, t: number, reading: number) {
  const counts = (speed * t * 2000) / (2 * Math.PI), angle = speed * t;
  const first = Math.ceil(counts - 8);
  const marks = Array.from({ length: 16 }, (_, i) => first + i)
    .map((n) => `<line class="line" x1="${(160 + (n - counts) * 18).toFixed(1)}" x2="${(160 + (n - counts) * 18).toFixed(1)}" y1="128" y2="148"/>`).join('');
  return `<svg viewBox="0 0 320 180" role="img" aria-label="Encoder disc after ${Math.floor(counts)} counts">
    <circle class="box" cx="64" cy="56" r="46"/><line class="accent" x1="64" y1="56" x2="${(64 + 42 * Math.cos(angle)).toFixed(1)}" y2="${(56 - 42 * Math.sin(angle)).toFixed(1)}"/><circle class="soft" cx="64" cy="56" r="7"/>
    <text x="128" y="40">count ${Math.floor(counts)}</text><text x="128" y="62">reading ${reading.toFixed(2)} rad/s</text><text class="dim" x="128" y="84">10 times slower than life</text>
    <line class="axis" x1="8" x2="312" y1="138" y2="138"/>${marks}<path class="fill-accent" d="M160 126l-7-12h14z"/>
    <text class="dim" x="160" y="170" text-anchor="middle">disc edge, magnified: one mark per count</text></svg>`;
}

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('es-speed', 'True speed (rad/s)', 0.1, 3, 0.1, 0.5)}${slider('es-window', 'Window (ms)', 1, 50, 1, 1)}
    <div class="draw" id="es-plot"></div><p class="status" role="status" id="es-status"></p>`);
  const show = scene(el, $('#es-plot'));
  const paint = () => {
    const speed = Number($<HTMLInputElement>('#es-speed').value), period = Number($<HTMLInputElement>('#es-window').value) / 1000;
    const values = speedByCounting(period, Math.ceil(0.2 / period), speed, 2000);
    const points = values.flatMap((v, i): [number, number][] => [[i * period, v], [Math.min((i + 1) * period, 0.2), v]]).filter(([t]) => t <= 0.2);
    $('#es-plot').innerHTML = plot(points, { x: [0, 0.2], y: [0, 7], target: speed, label: 'Speed estimated from counts over 0.2 seconds, with the true speed dashed' });
    // 2 s of picture is the chart's 0.2 s.
    show(2, (t) => disc(speed, t / 10, values[Math.min(values.length - 1, Math.floor(t / 10 / period))]!));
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
