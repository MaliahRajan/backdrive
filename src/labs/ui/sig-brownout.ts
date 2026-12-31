import { setOff } from '../el-scene';
import { scene } from '../scene';
import { html, seg, slider } from '../dom';
import { RESET_BELOW, sag, type Sag } from '../logic/sig';
import { met, tasks } from '../goals/sig-brownout';
import { missions, onAct } from '../missions';
import { bind } from '../sig-controls';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('sgb-emf', 'Battery voltage with nothing running (V)', 6, 12.6, 0.2, 8.4)}${slider('sgb-ohms', 'Resistance in battery and shared wire (Ω)', 0.05, 0.5, 0.05, 0.2)}
    ${slider('sgb-start', 'Starting current of each motor (A)', 0, 5, 0.5, 1)}${seg('sgb-drop', "Regulator’s dropout voltage", [['2', 'Needs 2 V spare'], ['0.5', 'Needs 0.5 V spare']], '2')}
    <div class="row"><button class="btn small" type="button" id="sgb-go">Start the motors</button></div>
    <div class="draw" id="sgb-view"></div><p class="status" role="status" id="sgb-status"></p>`);
  const state = { emf: 8.4, ohms: 0.2, start: 1, dropout: 2, ran: false, previous: null as Sag | null };
  let last: Sag | null = null;
  const show = scene(el, $('#sgb-view'));
  const paint = () => {
    const out = $('#sgb-status');
    const { battery, rail, reset } = sag(state);
    const X = (v: number) => 120 + v * 30;
    const ran = state.ran;
    show(2, (t) => setOff(ran && t > 0.5 ? battery : state.emf, reset, ran, t));
    $('#sgb-view').innerHTML = state.ran ? `<svg viewBox="0 0 540 96" role="img" aria-label="Battery ${battery.toFixed(2)} volts, computer supply ${rail.toFixed(2)} volts">
      <text class="dim" x="10" y="26">battery</text><rect class="soft" x="120" y="12" width="${(battery * 30).toFixed(1)}" height="18"/>
      <text class="dim" x="10" y="58">computer</text><rect class="fill-accent" x="120" y="44" width="${(rail * 30).toFixed(1)}" height="18"/>
      <line class="line dash" x1="${X(RESET_BELOW)}" x2="${X(RESET_BELOW)}" y1="38" y2="70"/><text class="dim" x="${X(RESET_BELOW)}" y="86" text-anchor="middle">reset line ${RESET_BELOW} V</text></svg>` : '';
    out.textContent = !state.ran ? 'Choose, then press Start the motors.' : `While the motors start: battery ${battery.toFixed(2)} V, computer ${rail.toFixed(2)} V. ${reset ? 'The computer resets.' : 'The computer stays up.'}`;
    out.className = `status ${state.ran ? (reset ? 'bad' : 'good') : ''}`;
  };
  bind(el, state, { 'sgb-emf': 'emf', 'sgb-ohms': 'ohms', 'sgb-start': 'start' }, { 'sgb-drop': ['dropout', Number] }, () => { state.ran = false; paint(); });
  $('#sgb-go').addEventListener('click', () => {
    state.previous = last;
    last = { emf: state.emf, ohms: state.ohms, start: state.start, dropout: state.dropout };
    state.ran = true;
    paint();
  });
  const pass = missions(el, 'sig-brownout', tasks);
  paint();
  onAct(el, () => met(state).forEach(pass));
}
