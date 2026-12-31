import { html, slider } from '../dom';
import { jumpLimit, lostSteps, simulate } from '../logic/steppers-servos';
import { plot } from '../plot';
import { at, scene } from '../scene';
import { met, tasks } from '../goals/steppers-servos-ramp';
import { missions, onAct } from '../missions';

/** The arm seen from above, turning flat. The dashed arm is the commanded angle. */
function top(angle: number, want: number) {
  const end = (a: number) => `x2="${(160 + 72 * Math.cos(a)).toFixed(1)}" y2="${(92 - 72 * Math.sin(a)).toFixed(1)}"`;
  return `<svg viewBox="0 0 320 180" role="img" aria-label="Arm seen from above at ${angle.toFixed(1)} radians, commanded ${want.toFixed(1)}">
    <circle class="axis" cx="160" cy="92" r="72"/><line class="line dash" x1="160" y1="92" ${end(want)}/>
    <line class="accent" x1="160" y1="92" ${end(angle)} style="stroke-width:9"/><circle class="box" cx="160" cy="92" r="14"/>
    <text class="dim" x="8" y="16">seen from above</text><text class="dim" x="8" y="174">dashed: asked for</text></svg>`;
}

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ssr-v', 'Top speed (rad per s)', 1, 8, 0.5, 2)}${slider('ssr-a', 'Ramp (rad per s², 0 = sudden start)', 0, 60, 5, 0)}
    <div class="draw" id="ssr-plot"></div><p class="status" role="status" id="ssr-status"></p>`);
  const show = scene(el, $('#ssr-plot'));
  const paint = () => {
    const speed = Number($<HTMLInputElement>('#ssr-v').value), a = Number($<HTMLInputElement>('#ssr-a').value);
    // A ramp too gentle to reach the top speed within one turn would break the profile.
    const reachable = a ? Math.min(speed, Math.sqrt(a * 2 * Math.PI)) : speed;
    const trace = simulate(reachable, a || undefined, 8);
    $('#ssr-plot').innerHTML = plot(trace.filter((_, i) => i % 100 === 0).map((p) => [p.t, p.angle]), { x: [0, 8], y: [-2, 8], target: 2 * Math.PI, label: 'Shaft angle in radians while asked to turn once' });
    show(8, (t) => top(at(trace, t).angle, at(trace, t).want));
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
