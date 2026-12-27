import { html, onSeg, seg, slider } from '../dom';
import { drive } from '../logic/brushless-motor';
import { met, tasks } from '../goals/bldc-commutate';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('bc-mode', 'Control method', [['six', 'Six-step'], ['foc', 'FOC']], 'six')}
    ${slider('bc-rotor', 'Rotor angle (electrical degrees)', 0, 359, 1, 0)}${slider('bc-off', 'Angle error (electrical degrees)', -120, 120, 1, 0)}
    <div class="draw" id="bc-view"></div><p class="status" role="status" id="bc-status"></p>`);
  let mode: 'six' | 'foc' = 'six';
  const arrow = (deg: number, len: number, cls: string) => {
    const a = (deg * Math.PI) / 180, x = 130 + len * Math.cos(a), y = 130 - len * Math.sin(a);
    const head = (s: number) => `${x - 10 * Math.cos(a + s)} ${y + 10 * Math.sin(a + s)}`;
    return `<path class="${cls}" d="M130 130L${x} ${y}M${head(0.5)}L${x} ${y}L${head(-0.5)}"/>`;
  };
  const paint = () => {
    const rotor = Number($<HTMLInputElement>('#bc-rotor').value), off = Number($<HTMLInputElement>('#bc-off').value);
    const d = drive(mode, rotor, off);
    const bar = Math.abs(d.torque) * 180;
    $('#bc-view').innerHTML = `<svg viewBox="0 0 440 260" role="img" aria-label="Rotor and coil field directions, and the share of full torque">
      <circle class="axis" cx="130" cy="130" r="100"/>${arrow(rotor, 70, 'line')}${arrow(d.field, 96, 'accent')}
      <text class="dim" x="258" y="70">short arrow: rotor magnet</text><text class="t-accent" x="258" y="95">long arrow: coil field</text>
      <text class="dim" x="258" y="150">torque, share of best</text><rect class="box" x="258" y="165" width="160" height="20" rx="3"/>
      <rect class="${d.torque < 0 ? 'box' : 'soft'}" x="258" y="165" width="${(bar * 160) / 180}" height="20" rx="3"/>
      <text x="258" y="210">${d.torque.toFixed(3)}</text></svg>`;
    const out = $('#bc-status');
    out.textContent = `${mode === 'six' ? `Sensor code ${d.code}, switches ${d.state}. ` : ''}Torque ${d.torque.toFixed(3)} of the best${d.torque < 0 ? ', and it pushes backwards' : ''}.`;
    out.className = `status ${d.torque > 0.95 ? 'good' : ''}`;
  };
  onSeg($('#bc-mode'), (v) => { mode = v as 'six' | 'foc'; paint(); });
  for (const id of ['bc-rotor', 'bc-off']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'bldc-commutate', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ mode, rotor: read('bc-rotor'), off: read('bc-off') }).forEach(pass));
}
