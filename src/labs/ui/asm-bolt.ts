import { html, onSeg, seg, slider } from '../dom';
import { joint, STRENGTH, type Bolted } from '../logic/asm-bolt';
import { met, tasks } from '../goals/asm-bolt';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('asb-n', 'Number of M3 screws', [['2', '2 screws'], ['3', '3 screws'], ['4', '4 screws']], '2')}
    ${seg('asb-w', 'Washers', [['no', 'No washers'], ['yes', 'Washers']], 'no')}
    ${slider('asb-t', 'Tightening torque on each screw (N·m)', 0.05, 0.6, 0.05, 0.05)}${slider('asb-m', 'Weight hung 10 cm from the joint (kg)', 0.25, 2, 0.25, 1)}
    <div class="draw" id="asb-view"></div>
    <p><button class="btn dark small" type="button" id="asb-go">Tighten and load</button></p>
    <p class="status" role="status" id="asb-status">A printed arm is screwed to a disc. Choose, then tighten and load it.</p>`);
  const pass = missions(el, 'asm-bolt', tasks);
  let screws = 2, washer = false;
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const read = (): Bolted => ({ screws, washer, torque: value('asb-t'), mass: value('asb-m') });
  const draw = (slipped: boolean, crushed: boolean) => {
    const turn = slipped ? 25 : 0;
    const at = Array.from({ length: screws }, (_, i) => (i / screws) * 2 * Math.PI);
    $('#asb-view').innerHTML = `<svg viewBox="0 0 540 200" role="img" aria-label="A disc with ${screws} screws holding an arm${slipped ? ', the arm has slipped round' : ''}${crushed ? ', the plastic is crushed under the screws' : ''}">
      <circle class="box" cx="130" cy="80" r="60"/>
      <g transform="rotate(${turn} 130 80)"><rect class="soft" x="90" y="62" width="330" height="36" rx="16"/>
      <line class="line" x1="410" x2="410" y1="80" y2="130"/><rect class="box" x="385" y="130" width="50" height="34" rx="4"/></g>
      ${at.map((a) => `<circle class="${crushed ? 'second' : 'box'}" cx="${(130 + 36 * Math.cos(a)).toFixed(1)}" cy="${(80 + 36 * Math.sin(a)).toFixed(1)}" r="${washer ? 10 : 7}"/>`).join('')}
      <text class="dim" x="10" y="190">${slipped ? 'Slipped' : 'Arm in place'}</text></svg>`;
  };
  const stale = () => { const s = $('#asb-status'); s.className = 'status'; s.textContent = 'Changed. Tighten and load again.'; draw(false, false); };
  for (const id of ['asb-t', 'asb-m']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(value(id)); stale(); });
  onSeg($('#asb-n'), (v) => { screws = Number(v); stale(); });
  onSeg($('#asb-w'), (v) => { washer = v === 'yes'; stale(); });
  $('#asb-go').addEventListener('click', () => {
    const s = read(), r = joint(s), out = $('#asb-status');
    draw(r.slips, r.crushed);
    out.className = `status ${r.slips || r.crushed ? 'bad' : 'good'}`;
    out.textContent = `Friction can resist ${r.holds.toFixed(2)} N·m and the weight asks ${r.load.toFixed(2)} N·m. Pressure under each head: ${r.stress.toFixed(0)} MPa of ${STRENGTH} allowed.${r.crushed ? ' The plastic is crushed, so the clamp will not last.' : r.slips ? ' The arm slips.' : ' It holds.'}`;
    met(s).forEach(pass);
  });
  draw(false, false);
}
