import { html, onSeg, seg, slider } from '../dom';
import { MOTOR_LIMIT, det, handAt, solve } from '../logic/singular';
import { met, tasks, type State } from '../goals/mov-singular';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ms-t2', 'Elbow angle (°), 0 is straight', 0, 150, 1, 60)}${slider('ms-dir', 'Direction (°): 0 out, 90 sideways, 180 in', 0, 345, 15, 90)}${slider('ms-speed', 'Hand speed asked for (m/s)', 0.02, 0.2, 0.02, 0.04)}
    ${seg('ms-method', 'Method', [['exact', 'Exact'], ['damped', 'Damped']], 'exact')}${slider('ms-lambda', 'Damping λ (used when Damped)', 0, 0.1, 0.005, 0.02)}
    <button class="btn small dark" type="button" id="ms-go">Try the move</button>
    <div class="draw" id="ms-view"></div><p class="status" role="status" id="ms-status"></p>`);
  let method: State['method'] = 'exact';
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const read = (ran: boolean): State => ({ t2: value('ms-t2'), dir: value('ms-dir'), speed: value('ms-speed'), lambda: value('ms-lambda'), method, ran });
  const X = (x: number) => 40 + x * 900;
  const Y = (y: number) => 330 - y * 900;
  const paint = (s: State) => {
    const { elbow, hand } = handAt(s.t2);
    const r = solve(s);
    const arrow = (v: { x: number; y: number }, cls: string) => {
      const x0 = X(hand.x), y0 = Y(hand.y), x1 = x0 + v.x * 450, y1 = y0 - v.y * 450;
      if (Math.hypot(x1 - x0, y1 - y0) < 2) return '';
      const a = Math.atan2(y1 - y0, x1 - x0);
      return `<path class="${cls}" d="M${x0} ${y0}L${x1} ${y1}M${x1 - 8 * Math.cos(a - 0.5)} ${y1 - 8 * Math.sin(a - 0.5)}L${x1} ${y1}L${x1 - 8 * Math.cos(a + 0.5)} ${y1 - 8 * Math.sin(a + 0.5)}"/>`;
    };
    $('#ms-view').innerHTML = `<svg viewBox="0 0 540 350" role="img" aria-label="The arm with its elbow at ${s.t2} degrees and the velocity asked for at the hand">
      <line class="axis" x1="10" x2="530" y1="${Y(0)}" y2="${Y(0)}"/>
      <path class="line" d="M${X(0)} ${Y(0)}L${X(elbow.x)} ${Y(elbow.y)}L${X(hand.x)} ${Y(hand.y)}"/>
      <circle class="box" cx="${X(0)}" cy="${Y(0)}" r="6"/><circle class="box" cx="${X(elbow.x)}" cy="${Y(elbow.y)}" r="5"/><circle class="fill-ink" cx="${X(hand.x)}" cy="${Y(hand.y)}" r="4"/>
      ${arrow(r.want, 'line dash')}${s.ran ? arrow(r.got, 'accent') : ''}
      <text class="dim" x="530" y="18" text-anchor="end">dashed: asked for</text><text class="t-accent" x="530" y="36" text-anchor="end">blue: what the joints give</text></svg>`;
    const out = $('#ms-status');
    const start = `det J = ${det(s.t2).toFixed(4)}. `;
    if (!s.ran) { out.textContent = `${start}Press Try the move.`; out.className = 'status'; return; }
    out.textContent = r.joints === null
      ? `${start}No answer: this pose is singular, and the exact method would divide by zero.`
      : r.top < 1e-6
      ? `${start}Both joint speeds are zero: the hand does not move at all.`
      : `${start}Shoulder ${r.joints[0].toFixed(2)} rad/s, elbow ${r.joints[1].toFixed(2)} rad/s${r.over ? `: over the ${MOTOR_LIMIT} rad/s limit` : ''}. The hand misses the velocity asked for by ${r.miss.toFixed(3)} m/s.`;
    out.className = `status ${r.joints === null || r.over || r.top < 1e-6 ? 'bad' : 'good'}`;
  };
  const changed = () => {
    for (const id of ['ms-t2', 'ms-dir', 'ms-speed', 'ms-lambda']) $(`#${id}-out`).textContent = $<HTMLInputElement>(`#${id}`).value;
    paint(read(false));
  };
  for (const id of ['ms-t2', 'ms-dir', 'ms-speed', 'ms-lambda']) $<HTMLInputElement>(`#${id}`).addEventListener('input', changed);
  onSeg($('#ms-method'), (v) => { method = v as State['method']; changed(); });
  paint(read(false));
  const pass = missions(el, 'mov-singular', tasks);
  $('#ms-go').addEventListener('click', () => { const s = read(true); paint(s); met(s).forEach(pass); });
}
