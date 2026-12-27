import { html, slider } from '../dom';
import { jumpLimit, lostSteps, simulate } from '../logic/steppers-servos';
import { plot } from '../plot';
import { met, tasks } from '../goals/steppers-servos-ramp';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ssr-v', 'Top speed (rad per s)', 1, 8, 0.5, 2)}${slider('ssr-a', 'Ramp (rad per s², 0 = sudden start)', 0, 60, 5, 0)}
    <div class="draw" id="ssr-plot"></div><p class="status" role="status" id="ssr-status"></p>`);
  const paint = () => {
    const speed = Number($<HTMLInputElement>('#ssr-v').value), a = Number($<HTMLInputElement>('#ssr-a').value);
    // A ramp too gentle to reach the top speed within one turn would break the profile.
    const reachable = a ? Math.min(speed, Math.sqrt(a * 2 * Math.PI)) : speed;
    const trace = simulate(reachable, a || undefined, 8);
    $('#ssr-plot').innerHTML = plot(trace.filter((_, i) => i % 100 === 0).map((p) => [p.t, p.angle]), { x: [0, 8], y: [-2, 8], target: 2 * Math.PI, label: 'Shaft angle in radians while asked to turn once' });
    const lost = lostSteps(trace);
    const out = $('#ssr-status');
    out.textContent = (lost ? `${lost} full steps lost. The driver does not know.` : 'No steps lost: the shaft finished where it was told.')
      + (a ? '' : ` Sudden-start estimate: ${jumpLimit().toFixed(2)} rad/s.`)
      + (reachable < speed ? ` This ramp only reaches ${reachable.toFixed(1)} rad/s.` : '');
    out.className = `status ${lost ? 'bad' : 'good'}`;
  };
  for (const id of ['ssr-v', 'ssr-a']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'steppers-servos-ramp', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ speed: read('ssr-v'), accel: read('ssr-a') }).forEach(pass));
}
