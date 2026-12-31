import { runtime } from '../el-scene';
import { scene } from '../scene';
import { html, slider } from '../dom';
import { workBox } from '../el-work';
import { battery, runtimeQuestion } from '../logic/electronics';
import { met, tasks } from '../goals/el-runtime';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('elr-ah', 'Capacity of the pack (Ah)', 0.5, 6, 0.1, 2.2)}${slider('elr-comp', 'Computer current at 5 V (A)', 0, 2, 0.1, 1)}
    ${slider('elr-motor', 'Current in each of two motors (A)', 0, 1.5, 0.1, 0)}${slider('elr-c', 'C rating of the pack', 1, 20, 1, 5)}
    <div class="draw" id="elr-view"></div><p class="status" role="status" id="elr-status"></p>`);
  const state = { ah: 2.2, computer: 1, motor: 0, c: 5, streak: 0 };
  const show = scene(el, $('#elr-view'));
  const paint = () => {
    const { watts, amps, limit, minutes, over } = battery(state);
    const X = (a: number) => 30 + Math.min(a, 12) * 40;
    // The whole run, to the planned stop at a fifth full, played in four seconds.
    show(4, (t) => runtime(1 - 0.8 * (t / 4), state.motor * t * 2, over, Number.isFinite(minutes) ? `minute ${((minutes * t) / 4).toFixed(0)} of ${minutes.toFixed(0)}` : 'nothing drawing'));
    $('#elr-view').innerHTML = `<svg viewBox="0 0 540 90" role="img" aria-label="The pack gives ${amps.toFixed(2)} amps; its rating allows ${limit.toFixed(1)} amps">
      <text class="dim" x="30" y="20">battery current, on a scale from 0 to 12 A; the line marks the rated limit</text>
      <rect class="fill-accent" x="30" y="34" width="${(X(amps) - 30).toFixed(1)}" height="18"/><line class="axis" x1="30" x2="510" y1="52" y2="52"/>
      ${limit <= 12 ? `<line class="line" x1="${X(limit)}" x2="${X(limit)}" y1="28" y2="60"/>` : ''}
      <text x="30" y="78">${amps.toFixed(2)} A drawn, ${limit.toFixed(1)} A allowed</text></svg>`;
    const out = $('#elr-status');
    const time = Number.isFinite(minutes) ? `about ${minutes.toFixed(0)} minutes` : 'no drain in this model';
    out.textContent = over ? `Over the rating: ${amps.toFixed(2)} A is more than ${limit.toFixed(1)} A. Do not run a real pack like this.` : `${watts.toFixed(2)} W from the battery: ${time}.`;
    out.className = `status ${over ? 'bad' : ''}`;
  };
  const pass = missions(el, 'el-runtime', tasks);
  for (const [id, key] of [['elr-ah', 'ah'], ['elr-comp', 'computer'], ['elr-motor', 'motor'], ['elr-c', 'c']] as const) {
    $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#${id}-out`).textContent = String(state[key]);
      paint();
    });
  }
  workBox(el, 'elr-work', runtimeQuestion, (n) => { state.streak = n; met(state).forEach(pass); });
  paint();
  onAct(el, () => met(state).forEach(pass));
}
