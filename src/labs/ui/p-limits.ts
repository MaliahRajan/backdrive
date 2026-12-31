import { html, slider } from '../dom';
import { simulate } from '../logic/control';
import { plot } from '../plot';
import { arm } from '../control-arm';
import { at, scene } from '../scene';
import { met, tasks } from '../goals/p-limits';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('pl-kp', 'Kp (N·m per rad)', 1, 40, 1, 5)}${slider('pl-t', 'Loop period (ms)', 1, 100, 1, 1)}${slider('pl-max', 'Torque limit (N·m)', 0.5, 6, 0.1, 3)}
    <div class="draw" id="pl-plot"></div><p class="status" role="status" id="pl-status"></p>`);
  const show = scene(el, $('#pl-plot'));
  const paint = () => {
    const [kp, ms, limit] = ['pl-kp', 'pl-t', 'pl-max'].map((id) => Number($<HTMLInputElement>(`#${id}`).value)) as [number, number, number];
    const trace = simulate({ kp, target: 0, seconds: 3, gravity: true, period: ms / 1000, limit });
    $('#pl-plot').innerHTML = plot(trace.filter((_, i) => i % 15 === 0).map((p) => [p.t, (p.angle * 180) / Math.PI]), { x: [0, 3], y: [-90, 30], target: 0, label: 'Arm angle in degrees while trying to stay level' });
    show(3, (t) => arm(at(trace, t).angle, 0, 'dashed: level'));
    const tail = trace.slice(-2000).map((p) => (p.angle * 180) / Math.PI);
    const swing = Math.max(...tail) - Math.min(...tail);
    const rest = tail.at(-1)!;
    const out = $('#pl-status');
    const falls = limit < 0.981;
    out.textContent = falls ? 'The motor cannot make the 0.98 N·m needed at level, so the arm sags until gravity’s torque falls to the limit.'
      : swing > 20 ? 'Still swinging hard: too much gain for this loop period.'
      : swing > 1 ? 'Still swinging after 3 seconds, so it has not come to rest.'
      : `It rests near ${Math.abs(rest).toFixed(1)}° ${rest < 0 ? 'below' : 'above'} level.`;
    out.className = `status ${falls || swing > 20 ? 'bad' : swing > 1 ? '' : 'good'}`;
  };
  for (const id of ['pl-kp', 'pl-t', 'pl-max']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'p-limits', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ kp: read('pl-kp'), ms: read('pl-t'), limit: read('pl-max') }).forEach(pass));
}
