import { html, slider } from '../dom';
import { forward, length } from '../logic/arm';
import { SPOT, met, tasks, type Joints } from '../goals/arm-reach';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('af-t1', 'Shoulder angle θ₁ (°)', -180, 180, 1, 60)}${slider('af-t2', 'Elbow angle θ₂ (°)', -180, 180, 1, 30)}
    <button class="btn small dark" type="button" id="af-go">Move the arm</button>
    <div class="draw" id="af-view"></div><p class="status" role="status" id="af-status"></p>`);
  const read = (): Joints => ({ t1: Number($<HTMLInputElement>('#af-t1').value), t2: Number($<HTMLInputElement>('#af-t2').value) });
  const X = (x: number) => 270 + x * 5;
  const Y = (y: number) => 185 - y * 5;
  const paint = ({ t1, t2 }: Joints) => {
    const { elbow, hand } = forward(t1, t2);
    const low = elbow.y < -0.01 || hand.y < -0.01;
    $('#af-view').innerHTML = `<svg viewBox="0 0 540 370" role="img" aria-label="The hand is at x ${hand.x.toFixed(1)}, y ${hand.y.toFixed(1)} cm">
      <circle class="axis dash" cx="270" cy="185" r="175"/><circle class="axis dash" cx="270" cy="185" r="25"/>
      <line class="line" x1="20" x2="520" y1="185" y2="185"/><text class="dim" x="520" y="202" text-anchor="end">table, y = 0</text>
      <rect class="box" x="${X(SPOT.x) - 6}" y="${Y(SPOT.y) - 6}" width="12" height="12"/>
      <path class="accent" d="M270 185 L${X(elbow.x)} ${Y(elbow.y)} L${X(hand.x)} ${Y(hand.y)}"/>
      <circle class="box" cx="270" cy="185" r="6"/><circle class="box" cx="${X(elbow.x)}" cy="${Y(elbow.y)}" r="5"/><circle class="fill-ink" cx="${X(hand.x)}" cy="${Y(hand.y)}" r="4"/>
      <text class="dim" x="8" y="18">square: the spot</text></svg>`;
    const out = $('#af-status');
    out.textContent = `θ₁ = ${t1}°, θ₂ = ${t2}°. Elbow (${elbow.x.toFixed(1)}, ${elbow.y.toFixed(1)}), hand (${hand.x.toFixed(1)}, ${hand.y.toFixed(1)}) cm, ${length(hand).toFixed(1)} cm from the shoulder.${low ? ' Part of the arm is below the table: a real arm would have hit it.' : ''}`;
    out.className = `status ${low ? 'bad' : 'good'}`;
  };
  for (const id of ['af-t1', 'af-t2']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  paint(read());
  const pass = missions(el, 'arm-reach', tasks);
  $('#af-go').addEventListener('click', () => { paint(read()); met(read()).forEach(pass); });
}
