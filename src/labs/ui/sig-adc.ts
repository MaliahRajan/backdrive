import { divider } from '../el-scene';
import { scene } from '../scene';
import { html, seg, slider } from '../dom';
import { adc, type Adc } from '../logic/sig';
import { met, tasks } from '../goals/sig-adc';
import { missions, onAct } from '../missions';
import { bind } from '../sig-controls';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('sga-bat', 'Battery voltage (V)', 9, 12.6, 0.1, 11.1)}
    ${seg('sga-top', 'Top resistor, battery to pin', [['10', '10 kΩ'], ['47', '47 kΩ'], ['100', '100 kΩ']], '100')}
    ${seg('sga-bottom', 'Bottom resistor, pin to ground', [['10', '10 kΩ'], ['27', '27 kΩ'], ['47', '47 kΩ'], ['100', '100 kΩ']], '10')}
    ${seg('sga-bits', 'Converter', [['8', '8 bits'], ['10', '10 bits'], ['12', '12 bits']], '10')}
    <div class="row"><button class="btn small" type="button" id="sga-go">Take a reading</button></div>
    <div class="draw" id="sga-view"></div><p class="status" role="status" id="sga-status"></p>`);
  const state = { battery: 11.1, top: 100, bottom: 10, bits: 10, ran: false, previous: null as Adc | null };
  let last: Adc | null = null;
  const show = scene(el, $('#sga-view'));
  const paint = () => {
    const out = $('#sga-status');
    const { pin, reading, over, shown, step } = adc(state);
    const X = (v: number) => 20 + Math.min(v, 12) * 40;
    show(3, (t) => divider(state.battery, state.top, state.bottom, pin, state.ran, over, t));
    $('#sga-view').innerHTML = state.ran ? `<svg viewBox="0 0 540 76" role="img" aria-label="${pin.toFixed(2)} volts on the pin, limit 3.3">
      <rect class="fill-accent" x="20" y="14" width="${(X(pin) - 20).toFixed(1)}" height="20"/><line class="axis" x1="20" x2="500" y1="34" y2="34"/>
      <line class="line dash" x1="${X(3.3)}" x2="${X(3.3)}" y1="6" y2="44"/><text class="dim" x="${X(3.3)}" y="60" text-anchor="middle">3.3 V limit</text>
      <text class="dim" x="500" y="60" text-anchor="end">12 V</text></svg>` : '';
    out.textContent = !state.ran ? 'Choose, then press Take a reading.' : over ? `${pin.toFixed(2)} V on the pin. A real 3.3 V pin could be destroyed.` : `${pin.toFixed(3)} V on the pin reads ${reading}, which the program turns back into ${shown.toFixed(3)} V. One step is ${(step * 1000).toFixed(1)} mV of battery.`;
    out.className = `status ${state.ran && over ? 'bad' : ''}`;
  };
  bind(el, state, { 'sga-bat': 'battery' }, { 'sga-top': ['top', Number], 'sga-bottom': ['bottom', Number], 'sga-bits': ['bits', Number] }, () => { state.ran = false; paint(); });
  $('#sga-go').addEventListener('click', () => {
    state.previous = last;
    last = { battery: state.battery, top: state.top, bottom: state.bottom, bits: state.bits };
    state.ran = true;
    paint();
  });
  const pass = missions(el, 'sig-adc', tasks);
  paint();
  onAct(el, () => met(state).forEach(pass));
}
