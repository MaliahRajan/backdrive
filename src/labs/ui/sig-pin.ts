import { pinLoad } from '../el-scene';
import { scene } from '../scene';
import { html, seg, slider } from '../dom';
import { PIN_LIMIT, pinCurrent, type Pin } from '../logic/sig';
import { met, tasks } from '../goals/sig-pin';
import { missions, onAct } from '../missions';
import { bind } from '../sig-controls';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('sgp-load', 'On the pin', [['led', 'LED'], ['motor', 'Small motor']], 'led')}
    ${slider('sgp-ohms', 'Resistor in series (Ω)', 0, 1000, 10, 100)}
    <div class="row"><button class="btn small" type="button" id="sgp-go">Switch the pin on</button></div>
    <div class="draw" id="sgp-view"></div><p class="status" role="status" id="sgp-status"></p>`);
  const state: Pin & { ran: boolean } = { load: 'led', ohms: 100, ran: false };
  const show = scene(el, $('#sgp-view'));
  const paint = () => {
    const out = $('#sgp-status');
    const { amps, over, works } = pinCurrent(state);
    show(3, (t) => pinLoad(state.load, state.ohms, amps, over, works, state.ran, t));
    const X = (a: number) => 20 + Math.min(a, 0.06) * 8000;
    $('#sgp-view').innerHTML = state.ran ? `<svg viewBox="0 0 540 76" role="img" aria-label="The pin gives ${(amps * 1000).toFixed(1)} milliamps against a limit of 16">
      <rect class="fill-accent" x="20" y="14" width="${(X(amps) - 20).toFixed(1)}" height="20"/><line class="axis" x1="20" x2="500" y1="34" y2="34"/>
      <line class="line dash" x1="${X(PIN_LIMIT)}" x2="${X(PIN_LIMIT)}" y1="6" y2="44"/><text class="dim" x="${X(PIN_LIMIT)}" y="60" text-anchor="middle">16 mA limit</text>
      <text class="dim" x="500" y="60" text-anchor="end">60 mA</text></svg>` : '';
    const what = state.load === 'led' ? (works ? 'The LED lights.' : 'Too little to see the LED.') : works ? 'The motor turns, for as long as the pin survives.' : 'The motor does not turn. A resistor does not make a motor safe on a real pin.';
    out.textContent = !state.ran ? 'Choose, then press Switch the pin on.' : `${(amps * 1000).toFixed(1)} mA. ${over ? 'Over the limit: a real pin could be damaged. ' : ''}${what}`;
    out.className = `status ${state.ran ? (over ? 'bad' : works ? 'good' : '') : ''}`;
  };
  bind(el, state, { 'sgp-ohms': 'ohms' }, { 'sgp-load': ['load', (v) => v] }, () => { state.ran = false; paint(); });
  $('#sgp-go').addEventListener('click', () => { state.ran = true; paint(); });
  const pass = missions(el, 'sig-pin', tasks);
  paint();
  onAct(el, () => met(state).forEach(pass));
}
