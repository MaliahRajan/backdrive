import { html, onSeg, seg, slider } from '../dom';
import { position, slope, speed } from '../logic/rate';
import { met, tasks } from '../goals/rate-slope';
import { missions, onAct } from '../missions';
import { cart, scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('rts-t', 'Start of the interval (s)', 0, 3, 0.5, 0)}
    ${seg('rts-h', 'Length of the interval', [['2', '2 s'], ['1', '1 s'], ['0.5', '0.5 s'], ['0.1', '0.1 s'], ['0.01', '0.01 s']], '2')}
    ${seg('rts-read', 'Position readings', [['exact', 'exact'], ['whole', 'whole centimetres']], 'exact')}
    <div class="draw" id="rts-view"></div>
    <div class="seg" role="group" aria-label="Measure"><button type="button" id="rts-go">Measure the speed</button></div>
    <p class="status" role="status" id="rts-status"></p>`);
  const show = scene(el, $('#rts-view'));
  let h = 2, whole = false, measured = false;
  const read = () => ({ t: Number($<HTMLInputElement>('#rts-t').value), h, whole });
  const paint = () => {
    const s = read();
    const X = (t: number) => 40 + t * 96, Y = (cm: number) => 200 - cm * 1.4;
    const curve = Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 8).toFixed(1)} ${Y(position(i / 8)).toFixed(1)}`).join('');
    const value = (t: number) => (s.whole ? Math.floor(position(t) + 0.5) : position(t));
    $('#rts-view').innerHTML = `<svg viewBox="0 0 540 230" role="img" aria-label="Position against time, with the two readings marked">
      <line class="axis" x1="40" x2="520" y1="200" y2="200"/><line class="axis" x1="40" x2="40" y1="10" y2="200"/>
      ${[0, 1, 2, 3, 4, 5].map((t) => `<text class="dim" x="${X(t)}" y="218" text-anchor="middle">${t} s</text>`).join('')}
      <text class="dim" x="48" y="20">position (cm)</text><path class="line" d="${curve}"/>
      <line class="accent" x1="${X(s.t)}" y1="${Y(value(s.t))}" x2="${X(s.t + s.h)}" y2="${Y(value(s.t + s.h))}"/>
      <circle class="fill-accent" cx="${X(s.t)}" cy="${Y(value(s.t))}" r="4"/><circle class="fill-accent" cx="${X(s.t + s.h)}" cy="${Y(value(s.t + s.h))}" r="4"/></svg>`;
    show(4, (t) => cart(position(t), 0, 80, undefined, `sensor reads ${+value(t).toFixed(1)} cm`));
    const out = $('#rts-status');
    if (!measured) { out.textContent = 'Choose an interval, then press Measure.'; out.className = 'status'; return; }
    const got = slope(s), miss = Math.abs(got - speed(s.t));
    out.textContent = `Readings ${+value(s.t).toFixed(4)} and ${+value(s.t + s.h).toFixed(4)} cm, ${s.h} s apart, give ${got.toFixed(2)} cm/s. The true speed at ${s.t} s is ${speed(s.t)} cm/s.`;
    out.className = `status ${miss <= 1 ? 'good' : 'bad'}`;
  };
  const edit = () => { measured = false; paint(); };
  $<HTMLInputElement>('#rts-t').addEventListener('input', (e) => { $('#rts-t-out').textContent = (e.target as HTMLInputElement).value; edit(); });
  onSeg($('#rts-h'), (v) => { h = Number(v); edit(); });
  onSeg($('#rts-read'), (v) => { whole = v === 'whole'; edit(); });
  $('#rts-go').addEventListener('click', () => { measured = true; paint(); });
  paint();
  const pass = missions(el, 'rate-slope', tasks);
  onAct(el, () => met({ ...read(), measured }).forEach(pass));
}
