import { html, slider } from '../dom';
import { forward, type P } from '../logic/arm';
import { handVelocity } from '../logic/kin-arm';
import { met, tasks, type Moving } from '../goals/kin-velocity';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('kv-t1', 'Shoulder angle θ₁ (°)', -90, 180, 15, 30)}${slider('kv-t2', 'Elbow angle θ₂ (°)', -180, 180, 15, 60)}
    ${slider('kv-w1', 'Shoulder speed (°/s)', -60, 60, 5, 0)}${slider('kv-w2', 'Elbow speed (°/s)', -60, 60, 5, 0)}
    <button class="btn small dark" type="button" id="kv-go">Set moving</button>
    <div class="draw" id="kv-view"></div><p class="status" role="status" id="kv-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (moving: boolean): Moving => ({ t1: num('#kv-t1'), t2: num('#kv-t2'), w1: num('#kv-w1'), w2: num('#kv-w2'), moving });
  const X = (x: number) => 270 + x * 4;
  const Y = (y: number) => 200 - y * 4;
  // 1 cm/s of hand speed is drawn as 0.6 cm.
  const arrow = (from: P, v: P, cls: string) => {
    const x1 = X(from.x), y1 = Y(from.y), x2 = X(from.x + 0.6 * v.x), y2 = Y(from.y + 0.6 * v.y);
    if (Math.hypot(x2 - x1, y2 - y1) < 2) return '';
    const a = Math.atan2(y2 - y1, x2 - x1);
    const tip = (s: number) => `${x2 - 9 * Math.cos(a + s)} ${y2 - 9 * Math.sin(a + s)}`;
    return `<path class="${cls}" d="M${x1} ${y1}L${x2} ${y2}M${tip(0.5)}L${x2} ${y2}L${tip(-0.5)}"/>`;
  };
  const paint = (s: Moving) => {
    const { elbow, hand } = forward(s.t1, s.t2);
    const v = handVelocity(s.t1, s.t2, s.w1, s.w2);
    const tip = { x: hand.x + 0.6 * v.first.x, y: hand.y + 0.6 * v.first.y };
    $('#kv-view').innerHTML = `<svg viewBox="0 0 540 400" role="img" aria-label="The arm and the velocity of its hand">
      <line class="axis" x1="20" x2="520" y1="200" y2="200"/><line class="axis" x1="270" x2="270" y1="10" y2="390"/>
      <path class="line" d="M270 200L${X(elbow.x)} ${Y(elbow.y)}L${X(hand.x)} ${Y(hand.y)}"/>
      <circle class="box" cx="270" cy="200" r="6"/><circle class="box" cx="${X(elbow.x)}" cy="${Y(elbow.y)}" r="5"/><circle class="fill-ink" cx="${X(hand.x)}" cy="${Y(hand.y)}" r="4"/>
      ${s.moving ? arrow(hand, v.first, 'accent') + arrow(tip, v.second, 'second') + arrow(hand, v.total, 'line dash') : ''}
      <text class="t-accent" x="8" y="18">blue: from the shoulder</text><text class="t-second" x="8" y="36">orange: from the elbow</text><text class="dim" x="8" y="54">dashed: the hand</text></svg>`;
    const f = (n: number) => (Math.abs(n) < 0.05 ? 0 : n).toFixed(1);
    $('#kv-status').textContent = s.moving
      ? `Shoulder part (${f(v.first.x)}, ${f(v.first.y)}), elbow part (${f(v.second.x)}, ${f(v.second.y)}). Hand: (${f(v.total.x)}, ${f(v.total.y)}) cm/s, speed ${f(Math.hypot(v.total.x, v.total.y))} cm/s.`
      : 'Set the pose and the two joint speeds, then press the button.';
  };
  for (const id of ['kv-t1', 'kv-t2', 'kv-w1', 'kv-w2']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(read(false)); });
  paint(read(false));
  const pass = missions(el, 'kin-velocity', tasks);
  $('#kv-go').addEventListener('click', () => { paint(read(true)); met(read(true)).forEach(pass); });
}
