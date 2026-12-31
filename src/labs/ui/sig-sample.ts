import { wobble } from '../el-scene';
import { scene } from '../scene';
import { html, slider } from '../dom';
import { apparent, readings } from '../logic/sig';
import { met, tasks } from '../goals/sig-sample';
import { missions, onAct } from '../missions';
import { bind } from '../sig-controls';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('sgs-f', 'True frequency of the signal (Hz)', 1, 20, 1, 3)}${slider('sgs-rate', 'Readings each second', 2, 100, 1, 40)}
    <div class="row"><button class="btn small" type="button" id="sgs-go">Record one second</button></div>
    <div class="draw" id="sgs-view"></div><p class="status" role="status" id="sgs-status"></p>`);
  const state = { f: 3, rate: 40, ran: false };
  const show = scene(el, $('#sgs-view'));
  const paint = () => {
    const out = $('#sgs-status');
    const seen = apparent(state.f, state.rate), points = readings(state.f, state.rate);
    show(8, (t) => wobble(state.f, state.rate, state.ran, t));
    const X = (t: number) => 20 + t * 500, Y = (v: number) => 62 - v * 48;
    const path = (p: [number, number][]) => p.map(([t, v], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    const wave = readings(state.f, 600);
    $('#sgs-view').innerHTML = state.ran ? `<svg viewBox="0 0 540 140" role="img" aria-label="One second of the signal with ${points.length} readings joined up">
      <path class="line dash" d="${path(wave)}"/><path class="accent" d="${path(points)}"/>
      ${points.map(([t, v]) => `<circle class="fill-ink" cx="${X(t).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3"/>`).join('')}
      <text class="dim" x="20" y="134">0 s</text><text class="dim" x="520" y="134" text-anchor="end">1 s</text></svg>` : '';
    const edge = state.rate === 2 * state.f;
    out.textContent = !state.ran ? 'Choose, then press Record one second.' : edge ? 'Exactly two readings in each cycle is the bare edge: started at another moment, this could read flat.' : `The signal is ${state.f} Hz. The readings ${seen === 0 ? 'never change: a flat line' : `look like a ${seen} Hz wave`}. ${(state.rate / state.f).toFixed(1)} readings in each true cycle.`;
    out.className = `status ${state.ran ? (seen === state.f && !edge ? 'good' : 'bad') : ''}`;
  };
  bind(el, state, { 'sgs-f': 'f', 'sgs-rate': 'rate' }, {}, () => { state.ran = false; paint(); });
  $('#sgs-go').addEventListener('click', () => { state.ran = true; paint(); });
  const pass = missions(el, 'sig-sample', tasks);
  paint();
  onAct(el, () => met(state).forEach(pass));
}
