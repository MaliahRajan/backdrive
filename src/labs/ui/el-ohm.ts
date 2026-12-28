import { html, slider } from '../dom';
import { workBox } from '../el-work';
import { current, ohmFirstQuestion } from '../logic/electronics';
import { met, tasks } from '../goals/el-ohm';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('elo-v', 'Voltage of the source (V)', 1, 12, 0.1, 5)}${slider('elo-r', 'Resistance (Ω)', 0.1, 50, 0.1, 25)}
    <div class="draw" id="elo-view"></div><p class="status" role="status" id="elo-status"></p>`);
  const state = { volts: 5, ohms: 25, streak: 0 };
  const paint = () => {
    const amps = current(state.volts, state.ohms);
    const bar = Math.min(amps, 12) * 40;
    $('#elo-view').innerHTML = `<svg viewBox="0 0 540 190" role="img" aria-label="${amps.toFixed(2)} amps flow round a circuit of one source and one resistor">
      <path class="line" d="M80 40H440V60M440 100V120H80V100M80 60V40"/><rect class="box" x="55" y="60" width="50" height="40" rx="6"/><text x="80" y="85" text-anchor="middle">+ −</text>
      <rect class="soft" x="420" y="60" width="40" height="40" rx="4"/><text x="440" y="85" text-anchor="middle">R</text>
      <text x="260" y="30" text-anchor="middle">${state.volts.toFixed(1)} V source, ${state.ohms.toFixed(1)} Ω</text><path class="accent" d="M250 33l10 7l-10 7"/>
      <text class="dim" x="30" y="148">current, on a scale from 0 to 12 A</text><line class="axis" x1="30" x2="510" y1="170" y2="170"/>
      <rect class="fill-accent" x="30" y="156" width="${bar.toFixed(1)}" height="14"/></svg>`;
    const out = $('#elo-status');
    out.textContent = amps > 10 ? `${amps.toFixed(1)} A: a very large current. Much smaller currents than this can already overheat small parts and thin wire.` : `Current = ${state.volts.toFixed(1)} ÷ ${state.ohms.toFixed(1)} = ${amps.toFixed(3)} A.`;
    out.className = `status ${amps > 10 ? 'bad' : ''}`;
  };
  const pass = missions(el, 'el-ohm', tasks);
  for (const [id, key] of [['elo-v', 'volts'], ['elo-r', 'ohms']] as const) {
    $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#${id}-out`).textContent = String(state[key]);
      paint();
    });
  }
  workBox(el, 'elo-work', ohmFirstQuestion, (n) => { state.streak = n; met(state).forEach(pass); });
  paint();
  onAct(el, () => met(state).forEach(pass));
}
