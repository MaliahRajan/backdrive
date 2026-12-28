import { html, slider } from '../dom';
import { push, type Push } from '../logic/m3-maths';
import { met, tasks } from '../goals/m3-dot';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('md-fx', 'Push, x part (N)', -10, 10, 1, 0)}${slider('md-fy', 'Push, y part (N)', -10, 10, 1, 0)}${slider('md-d', 'Where it is applied, along the link (cm)', 5, 20, 1, 20)}
    <button class="btn small dark" type="button" id="md-go">Push</button>
    <div class="draw" id="md-view"></div><p class="status" role="status" id="md-status"></p>`);
  const read = (): Push => ({ fx: Number($<HTMLInputElement>('#md-fx').value), fy: Number($<HTMLInputElement>('#md-fy').value), d: Number($<HTMLInputElement>('#md-d').value) });
  // 12 pixels for each centimetre of link and for each newton of push.
  const paint = (s: Push) => {
    const p = push(s);
    const x = 170 + 0.8 * s.d * 12, y = 230 - 0.6 * s.d * 12;
    const tx = x + s.fx * 12, ty = y - s.fy * 12;
    const a = Math.atan2(ty - y, tx - x);
    const head = p.size ? `<path class="second" d="M${tx - 9 * Math.cos(a - 0.5)} ${ty - 9 * Math.sin(a - 0.5)}L${tx} ${ty}L${tx - 9 * Math.cos(a + 0.5)} ${ty - 9 * Math.sin(a + 0.5)}"/>` : '';
    $('#md-view').innerHTML = `<svg viewBox="0 -40 540 420" role="img" aria-label="A push of ${p.size.toFixed(1)} newtons at ${s.d} cm along the link gives ${p.torque.toFixed(2)} newton metres">
      <line class="axis" x1="30" x2="510" y1="230" y2="230"/><line class="axis" x1="170" x2="170" y1="20" y2="370"/>
      <line class="line" x1="170" y1="230" x2="${170 + 16 * 12}" y2="${230 - 12 * 12}"/><circle class="box" cx="170" cy="230" r="7"/>
      <line class="second" x1="${x}" y1="${y}" x2="${tx}" y2="${ty}"/>${head}<circle class="fill-ink" cx="${x}" cy="${y}" r="5"/>
      <text class="dim" x="8" y="-20">thin line: the 20 cm link</text><text class="dim" x="8" y="-2">orange: the push</text><text class="dim" x="180" y="248">shoulder</text></svg>`;
    const turn = Math.abs(p.torque) < 1e-9 ? 'no turning at all' : `${Math.abs(p.torque).toFixed(2)} N·m ${p.torque > 0 ? 'anticlockwise' : 'clockwise'}`;
    $('#md-status').textContent = `Push ${p.size.toFixed(2)} N. Dot product (arm along the link · push) = ${p.dot.toFixed(2)} N·m. Torque: ${turn}.${p.angle === null ? '' : ` Angle between link and push ${p.angle.toFixed(1)}°.`}`;
  };
  for (const id of ['md-fx', 'md-fy', 'md-d']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  paint(read());
  $('#md-status').textContent = 'Set a push, then press the button.';
  const pass = missions(el, 'm3-dot', tasks);
  $('#md-go').addEventListener('click', () => { paint(read()); met(read()).forEach(pass); });
}
