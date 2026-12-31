import { html, onSeg, seg, slider } from '../dom';
import { run } from '../logic/feedback';
import { plot } from '../plot';
import { arm } from '../control-arm';
import { scene } from '../scene';
import { met, tasks } from '../goals/feedback-loop';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('fb-mode', 'Control mode', [['open', 'Open loop'], ['closed', 'Closed loop']], 'open')}
    ${seg('fb-sign', 'Direction of the correction', [['1', 'Correct sign'], ['-1', 'Reversed sign']], '1')}
    ${slider('fb-b', 'Real friction (N·m·s per rad)', 0.02, 0.15, 0.01, 0.05)}${slider('fb-knock', 'Knock at 1 s (N·m, for 0.1 s)', -0.3, 0.3, 0.05, 0.2)}${slider('fb-off', 'Sensor reads high by (degrees)', -5, 5, 1, 0)}
    <div class="draw" id="fb-plot"></div><p class="status" role="status" id="fb-status"></p>`);
  const show = scene(el, $('#fb-plot'));
  let closed = false;
  let sign: 1 | -1 = 1;
  const paint = () => {
    const [friction, nudge, off] = ['fb-b', 'fb-knock', 'fb-off'].map((id) => Number($<HTMLInputElement>(`#${id}`).value)) as [number, number, number];
    const trace = run({ closed, friction, nudge, sign, offset: (off * Math.PI) / 180 });
    const deg = (a: number) => (a * 180) / Math.PI;
    const points = trace.filter((_, i) => i % 40 === 0).map((a, i) => [i * 0.02, deg(a)] as [number, number]);
    $('#fb-plot').innerHTML = plot(points, { x: [0, 8], y: closed && sign === -1 ? [-180, 180] : [-30, 90], target: 30, label: 'Joint angle in degrees over eight seconds' });
    show(8, (t) => arm(trace[Math.min(trace.length - 1, Math.round(t / 0.0005))]!, Math.PI / 6, t >= 1 && t < 1.1 && nudge !== 0 ? 'knock!' : 'dashed: the target'));
    const end = deg(trace.at(-1)!);
    const miss = Math.abs(end - 30);
    const out = $('#fb-status');
    const runaway = closed && sign === -1;
    out.textContent = runaway ? 'Reversed sign: every correction makes the error larger, until the joint hits a stop.'
      : `After 8 s the joint is at ${end.toFixed(1)}°, ${miss < 0.5 ? 'on the target' : `${miss.toFixed(1)}° away from the 30° target`}.${closed ? '' : ' Open loop ignores the sensor and the sign setting.'}`;
    out.className = `status ${runaway ? 'bad' : miss < 0.5 ? 'good' : ''}`;
  };
  onSeg($('#fb-mode'), (v) => { closed = v === 'closed'; paint(); });
  onSeg($('#fb-sign'), (v) => { sign = v === '-1' ? -1 : 1; paint(); });
  for (const id of ['fb-b', 'fb-knock', 'fb-off']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'feedback-loop', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ closed, sign, friction: read('fb-b'), knock: read('fb-knock'), off: read('fb-off') }).forEach(pass));
}
