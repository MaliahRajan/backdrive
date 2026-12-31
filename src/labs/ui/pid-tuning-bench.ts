import { html, slider } from '../dom';
import { BENCH_MISSIONS, passes, pidMeasure, pidReport, pidRun } from '../logic/pid-tuning';
import { missions } from '../missions';
import { plot } from '../plot';
import { arm } from '../control-arm';
import { at, scene } from '../scene';

export default function mount(el: HTMLElement) {
  const ids = ['ptb-kp', 'ptb-ki', 'ptb-kd', 'ptb-load'] as const;
  const $ = html(el, `${slider(ids[0], 'Kp (N·m per rad)', 0, 10, 0.2, 2)}${slider(ids[1], 'Ki (N·m per rad per s)', 0, 40, 1, 0)}${slider(ids[2], 'Kd (N·m·s per rad)', 0, 0.8, 0.02, 0)}${slider(ids[3], 'Weight (times 0.5 kg)', 1, 3, 0.5, 1)}
    <div class="draw" id="ptb-plot"></div><p class="status" role="status" id="ptb-status"></p>`);
  const pass = missions(el, 'pid-tuning-bench', BENCH_MISSIONS);
  const robust = new Map<string, Set<number>>();
  const show = scene(el, $('#ptb-plot'));
  const paint = () => {
    const [kp, ki, kd, load] = ids.map((id) => Number($<HTMLInputElement>(`#${id}`).value)) as [number, number, number, number];
    const trace = pidRun({ kp, ki, kd, load, seconds: 4 });
    $('#ptb-plot').innerHTML = plot(trace.filter((_, i) => i % 20 === 0).map((p) => [p.t, p.deg]), { x: [0, 4], y: [-90, 90], target: 30, label: 'Joint angle in degrees over four seconds, target 30' });
    show(4, (t) => arm((at(trace, t).deg * Math.PI) / 180, Math.PI / 6, `weight ${(0.5 * load).toFixed(2)} kg`));
    const m = pidMeasure(trace);
    if (load === 1 && passes(trace, 1, 15)) pass('target');
    if (load === 1 && passes(trace, 0.4, 5)) pass('fast');
    if ((load === 1 || load === 3) && passes(trace, 2, 25)) {
      const gains = `${kp}/${ki}/${kd}`;
      const weights = robust.get(gains) ?? new Set<number>();
      robust.set(gains, weights.add(load));
      if (weights.size === 2) pass('robust');
    }
    const good = !m.swinging && m.settle !== null && m.settle <= 1 && m.overshoot <= 15;
    const out = $('#ptb-status');
    out.textContent = `${pidReport('Result', trace)}.${good ? ' Meets the target: overshoot 15% or less, settled within 1 s.' : ''}`;
    out.className = `status ${good ? 'good' : m.swinging ? 'bad' : ''}`;
  };
  for (const id of ids) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
}
