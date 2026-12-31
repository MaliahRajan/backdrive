import { arm } from '../control-arm';
import { html, onSeg, seg, slider } from '../dom';
import { AMAX, VMAX, at, judge, peaks, type Shape } from '../logic/trajectory';
import { met, tasks, type State } from '../goals/mov-trajectory';
import { plot } from '../plot';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('mt-shape', 'Shape of the move', [['constant', 'Constant speed'], ['cubic', 'Cubic'], ['quintic', 'Quintic'], ['trapezoid', 'Trapezoid']], 'constant')}
    ${slider('mt-time', 'Time for the move (s)', 0.6, 2.5, 0.02, 2)}${slider('mt-accel', 'Trapezoid acceleration (°/s²)', 100, 600, 20, 200)}
    <button class="btn small dark" type="button" id="mt-go">Run the move</button>
    <p class="label">Speed (°/s), dashed line: the limit</p><div class="draw" id="mt-speed"></div>
    <p class="label">Acceleration (°/s²), dashed line: the limit</p><div class="draw" id="mt-acc"></div>
    <p class="status" role="status" id="mt-status"></p>`);
  // The joint itself, making the move over the same seconds as the charts.
  const play = scene(el, $('#mt-go').nextElementSibling!);
  const show = (s: State) => {
    const moves = s.ran && at(s, 0) !== null;
    play(moves ? s.time : 0.001, (t) => {
      const [angle, speed] = moves ? at(s, t)! : [0, 0];
      return arm((angle * Math.PI) / 180, Math.PI / 2, moves ? `${angle.toFixed(0)}°, ${speed.toFixed(0)} °/s` : s.ran ? 'no such move' : 'not run yet');
    });
  };
  let shape: Shape = 'constant';
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const read = (ran: boolean): State => ({ shape, time: value('mt-time'), accel: value('mt-accel'), ran });
  const paint = (s: State) => {
    show(s);
    const out = $('#mt-status');
    const top = s.ran ? peaks(s) : null;
    const times = Array.from({ length: 301 }, (_, i) => (s.time * i) / 300);
    const points = (k: 1 | 2) => (top ? times.map((t) => [t, at(s, t)![k]] as [number, number]) : []);
    const rates = points(2);
    // The axes stretch to fit the peaks, so that no curve is drawn with a flat top it does not have.
    const high = Math.max(200, Math.ceil((top?.speed ?? 0) / 200) * 200);
    const wide = Math.max(800, Math.ceil((top && Number.isFinite(top.accel) ? top.accel : 0) / 800) * 800);
    // Constant speed jumps at both ends: draw each jump as a spike off the chart.
    if (s.shape === 'constant' && top) { rates.unshift([0, 0], [0, 900]); rates.push([s.time, -900], [s.time, 0]); }
    $('#mt-speed').innerHTML = plot(points(1), { x: [0, 2.5], y: [0, high], target: VMAX, label: 'Speed against time' });
    $('#mt-acc').innerHTML = plot(rates, { x: [0, 2.5], y: [-wide, wide], target: AMAX, label: 'Acceleration against time' });
    if (!s.ran) { out.textContent = 'Choose a shape and a time, then press Run the move.'; out.className = 'status'; return; }
    if (!top) {
      out.textContent = `No trapezoid: at ${s.accel} °/s² there is not time to cover 90° in ${s.time} s.`;
      out.className = 'status bad';
      return;
    }
    const { fast, harsh } = judge(s);
    const acc = Number.isFinite(top.accel) ? `${top.accel.toFixed(0)} °/s²` : 'unlimited, because the speed jumps';
    out.textContent = `Peak speed ${top.speed.toFixed(0)} °/s${fast ? ` (over ${VMAX})` : ''}. Peak acceleration ${acc}${harsh ? ` (over ${AMAX})` : ''}.`;
    out.className = `status ${fast || harsh ? 'bad' : 'good'}`;
  };
  for (const id of ['mt-time', 'mt-accel']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = $<HTMLInputElement>(`#${id}`).value; paint(read(false)); });
  onSeg($('#mt-shape'), (v) => { shape = v as Shape; paint(read(false)); });
  paint(read(false));
  const pass = missions(el, 'mov-trajectory', tasks);
  $('#mt-go').addEventListener('click', () => { const s = read(true); paint(s); met(s).forEach(pass); });
}
