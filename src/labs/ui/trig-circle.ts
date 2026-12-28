import { html, onSeg, seg, slider } from '../dom';
import { solve, type Link, type Method } from '../logic/trig-circle';
import { met, tasks } from '../goals/trig-circle';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('trc-angle', 'Angle (degrees)', -180, 180, 5, 30)}${slider('trc-radius', 'Link length (m)', 0.1, 0.3, 0.05, 0.2)}
    ${seg('trc-method', 'How to get the angle back', [['atan2', 'atan2(y, x)'], ['atan', 'atan(y / x)']], 'atan2')}
    <div class="draw" id="trc-view"></div>
    <div class="seg"><button type="button" id="trc-check">Check</button></div>
    <p class="status" role="status" id="trc-status"></p>`);
  let method: Method = 'atan2', checked = false;
  const read = (): Link => ({ angle: Number($<HTMLInputElement>('#trc-angle').value), radius: Number($<HTMLInputElement>('#trc-radius').value), method });
  const show = (v: number, places = 3) => (Math.abs(v) < 0.5 * 10 ** -places ? 0 : v).toFixed(places);
  const paint = () => {
    const s = read();
    const { x, y, arc, back, wrong } = solve(s);
    // One scale for both directions, so lengths and angles are true.
    const S = 360, cx = 130, cy = 130;
    const at = (r: number, a: number) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(cy - r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
    const path = (r: number, to: number) => `M${Array.from({ length: 37 }, (_, i) => at(r, (to * i) / 36)).join('L')}`;
    $('#trc-view').innerHTML = `<svg viewBox="0 0 540 260" role="img" aria-label="A link ${s.radius} m long at ${s.angle} degrees. Its end is at x ${show(x)}, y ${show(y)}.">
      <line class="axis" x1="10" x2="250" y1="${cy}" y2="${cy}"/><line class="axis" x1="${cx}" x2="${cx}" y1="10" y2="250"/>
      <path class="axis" d="${path(s.radius * S, 360)}"/><path class="second" d="${path(s.radius * S, s.angle)}"/>
      <path class="accent" d="M${cx} ${cy}L${at(s.radius * S, s.angle)}"/><path class="line dash" d="M${cx} ${cy}L${at(s.radius * S * 0.75, back)}"/>
      <text x="290" y="50">x = ${show(x)} m</text><text x="290" y="76">y = ${show(y)} m</text><text x="290" y="102">arc = ${show(arc)} m</text>
      <text x="290" y="128">angle = ${show((s.angle * Math.PI) / 180, 2)} rad</text>
      <text class="dim" x="290" y="170">dashed line: ${s.method} answer</text><text x="290" y="194">${show(back, 1)}°</text></svg>`;
    const out = $('#trc-status');
    out.textContent = wrong ? `${s.method} says ${show(back, 1)}°, but the link is at ${s.angle}°.` : `${s.method} gets the direction back: ${show(back, 1)}°.`;
    out.className = `status ${checked || wrong ? (wrong ? 'bad' : 'good') : ''}`;
  };
  const stale = () => { checked = false; paint(); };
  for (const id of ['trc-angle', 'trc-radius']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; stale(); });
  onSeg($('#trc-method'), (v) => { method = v as Method; stale(); });
  $('#trc-check').addEventListener('click', () => { checked = true; paint(); });
  paint();
  const pass = missions(el, 'trig-circle', tasks);
  onAct(el, () => met({ ...read(), checked }).forEach(pass));
}
