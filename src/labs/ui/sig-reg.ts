import { regulator } from '../el-scene';
import { scene } from '../scene';
import { html, seg, slider } from '../dom';
import { regulate, type Kind } from '../logic/sig';
import { met, tasks } from '../goals/sig-reg';
import { missions, onAct } from '../missions';
import { bind } from '../sig-controls';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('sgr-kind', 'Regulator', [['linear', 'Linear'], ['switching', 'Switching']], 'linear')}
    ${slider('sgr-vin', 'Input voltage (V)', 5, 12.6, 0.1, 11.1)}${slider('sgr-load', 'Current taken at the output (A)', 0, 2, 0.1, 0.2)}
    <div class="row"><button class="btn small" type="button" id="sgr-go">Power up</button></div>
    <div class="draw" id="sgr-view"></div><p class="status" role="status" id="sgr-status"></p>`);
  const state = { kind: 'linear' as Kind, vin: 11.1, load: 0.2, ran: false };
  const show = scene(el, $('#sgr-view'));
  const paint = () => {
    const out = $('#sgr-status');
    const { vout, heat, amps, efficiency } = regulate(state);
    const on = state.ran;
    show(3, (t) => regulator(heat, vout >= 4.75, on, t));
    const bar = (y: number, label: string, watts: number, cls: string) =>
      `<text class="dim" x="10" y="${y + 14}">${label}</text><rect class="${cls}" x="150" y="${y}" width="${(Math.min(watts, 16) * 20).toFixed(1)}" height="18"/><text x="${(156 + Math.min(watts, 16) * 20).toFixed(1)}" y="${y + 14}">${watts.toFixed(2)} W</text>`;
    $('#sgr-view').innerHTML = state.ran ? `<svg viewBox="0 0 540 70" role="img" aria-label="${(vout * state.load).toFixed(2)} watts delivered and ${heat.toFixed(2)} watts of heat">
      ${bar(10, 'to the computer', vout * state.load, 'fill-accent')}${bar(42, 'heat in regulator', heat, 'soft')}</svg>` : '';
    out.textContent = state.ran ? `Output ${vout.toFixed(2)} V. ${amps.toFixed(2)} A from the battery, efficiency ${(efficiency * 100).toFixed(0)}%, ${heat.toFixed(2)} W of heat.` : 'Choose, then press Power up.';
    out.className = `status ${state.ran && (heat >= 5 || vout < 4.75) ? 'bad' : ''}`;
  };
  bind(el, state, { 'sgr-vin': 'vin', 'sgr-load': 'load' }, { 'sgr-kind': ['kind', (v) => v] }, () => { state.ran = false; paint(); });
  $('#sgr-go').addEventListener('click', () => { state.ran = true; paint(); });
  const pass = missions(el, 'sig-reg', tasks);
  paint();
  onAct(el, () => met(state).forEach(pass));
}
