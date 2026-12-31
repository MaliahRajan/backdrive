import { html, slider } from '../dom';
import { kiLimit, simulate } from '../logic/integral';
import { plot } from '../plot';
import { arm } from '../control-arm';
import { at, scene } from '../scene';
import { met, tasks } from '../goals/i-hold';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ih-kp', 'Kp (N·m per rad)', 2, 12, 0.5, 5)}${slider('ih-ki', 'Ki (N·m per rad·s)', 0, 20, 0.5, 4)}
    <div class="draw" id="ih-plot"></div><p class="status" role="status" id="ih-status"></p>`);
  const show = scene(el, $('#ih-plot'));
  const paint = () => {
    const kp = Number($<HTMLInputElement>('#ih-kp').value), ki = Number($<HTMLInputElement>('#ih-ki').value);
    const trace = simulate({ kp, ki, seconds: 8 });
    $('#ih-plot').innerHTML = plot(trace.filter((_, i) => i % 20 === 0).map((p) => [p.t, (p.angle * 180) / Math.PI]), { x: [0, 8], y: [-60, 40], target: 0, label: 'Arm angle in degrees while trying to stay level' });
    show(8, (t) => arm(at(trace, t).angle, 0, 'dashed: level'));
    const limit = kiLimit(kp);
    const end = (trace.at(-1)!.angle * 180) / Math.PI;
    const out = $('#ih-status');
    out.textContent = ki > limit ? `Ki is above the limit of ${limit.toFixed(1)}: the swings grow.`
      : ki === limit ? `Ki is at the limit of ${limit.toFixed(1)}: the swings do not settle.`
      : `Limit for Ki is ${limit.toFixed(1)}. At 8 s the arm is at ${end.toFixed(1)}°.`;
    out.className = `status ${ki >= limit ? 'bad' : Math.abs(end) < 1 ? 'good' : ''}`;
  };
  for (const id of ['ih-kp', 'ih-ki']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'i-hold', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ kp: read('ih-kp'), ki: read('ih-ki') }).forEach(pass));
}
