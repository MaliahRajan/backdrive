import { pwmLoad } from '../el-scene';
import { scene } from '../scene';
import { html, seg, slider } from '../dom';
import { pwm, type Pwm } from '../logic/sig';
import { met, tasks } from '../goals/sig-pwm';
import { missions, onAct } from '../missions';
import { bind } from '../sig-controls';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('sgw-duty', 'Duty cycle (%)', 0, 100, 1, 50)}
    ${seg('sgw-hz', 'Frequency', [['10', '10 Hz'], ['30', '30 Hz'], ['100', '100 Hz'], ['500', '500 Hz'], ['1000', '1000 Hz']], '100')}
    <div class="row"><button class="btn small" type="button" id="sgw-go">Run the pin</button></div>
    <div class="draw" id="sgw-view"></div><p class="status" role="status" id="sgw-status"></p>`);
  const state = { duty: 50, hz: 100, ran: false, previous: null as Pwm | null };
  let last: Pwm | null = null;
  const show = scene(el, $('#sgw-view'));
  const paint = () => {
    const out = $('#sgw-status');
    const { period, on, average, blinks } = pwm(state);
    show(4, (t) => pwmLoad(state.duty, state.hz, blinks, state.ran, t));
    const X = (ms: number) => 40 + ms * 2.4, Y = (v: number) => 90 - v * 20;
    let d = `M40 ${Y(0)}`;
    for (let t = 0; t < 200 - 1e-9; t += period) if (state.duty > 0) d += `L${X(t).toFixed(1)} ${Y(0)}V${Y(3.3)}H${X(Math.min(t + on, 200)).toFixed(1)}V${Y(0)}`;
    $('#sgw-view').innerHTML = state.ran ? `<svg viewBox="0 0 540 116" role="img" aria-label="A fifth of a second of the signal, average ${average.toFixed(2)} volts">
      <text class="dim" x="34" y="${Y(3.3) + 4}" text-anchor="end">3.3</text><text class="dim" x="34" y="${Y(0) + 4}" text-anchor="end">0</text>
      <path class="accent" d="${d}L520 ${Y(0)}"/><line class="line dash" x1="40" x2="520" y1="${Y(average)}" y2="${Y(average)}"/>
      <text class="dim" x="40" y="108">0 ms</text><text class="dim" x="520" y="108" text-anchor="end">200 ms</text></svg>` : '';
    out.textContent = !state.ran ? 'Choose, then press Run the pin.' : `On for ${on.toFixed(2)} ms of every ${period.toFixed(2)} ms. Average ${average.toFixed(2)} V. ${blinks ? 'A lamp would visibly blink.' : 'A lamp would look steady.'}`;
    out.className = `status ${state.ran && blinks ? 'bad' : ''}`;
  };
  bind(el, state, { 'sgw-duty': 'duty' }, { 'sgw-hz': ['hz', Number] }, () => { state.ran = false; paint(); });
  $('#sgw-go').addEventListener('click', () => {
    state.previous = last;
    last = { duty: state.duty, hz: state.hz };
    state.ran = true;
    paint();
  });
  const pass = missions(el, 'sig-pwm', tasks);
  paint();
  onAct(el, () => met(state).forEach(pass));
}
