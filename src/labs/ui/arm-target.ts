import { html, onSeg, seg, slider } from '../dom';
import { met, solve, tasks, type Ask } from '../goals/arm-target';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('at-x', 'Target x (cm)', 0, 45, 1, 25)}${slider('at-y', 'Target y (cm)', -10, 40, 1, 15)}
    ${seg('at-elbow', 'Elbow', [['up', 'Elbow up (θ₂ negative)'], ['down', 'Elbow down (θ₂ positive)']], 'up')}
    ${seg('at-reach', 'Out of reach', [['refuse', 'Refuse'], ['clamp', 'Clamp']], 'refuse')}
    <button class="btn small dark" type="button" id="at-go">Send the target</button>
    <div class="draw" id="at-view"></div><p class="status" role="status" id="at-status"></p>`);
  let elbow: Ask['elbow'] = 'up', clamp = false;
  const read = (): Ask => ({ x: Number($<HTMLInputElement>('#at-x').value), y: Number($<HTMLInputElement>('#at-y').value), elbow, clamp });
  const X = (x: number) => 150 + x * 6;
  const Y = (y: number) => 260 - y * 6;
  const paint = (a: Ask) => {
    const s = solve(a), low = !!s.arm && (s.arm.elbow.y < -0.01 || s.arm.hand.y < -0.01);
    $('#at-view').innerHTML = `<svg viewBox="0 0 540 400" role="img" aria-label="${s.arm ? `The arm ends with its hand at x ${s.arm.hand.x.toFixed(1)}, y ${s.arm.hand.y.toFixed(1)} cm` : 'The target is refused and no arm is drawn'}">
      <line class="line" x1="10" x2="530" y1="260" y2="260"/><text class="dim" x="530" y="278" text-anchor="end">table</text>
      <path class="axis dash" d="M150 50 A210 210 0 0 1 275 429"/><path class="axis dash" d="M150 230 A30 30 0 0 1 150 290"/>
      ${s.arm ? `<path class="accent" d="M150 260 L${X(s.arm.elbow.x)} ${Y(s.arm.elbow.y)} L${X(s.arm.hand.x)} ${Y(s.arm.hand.y)}"/><circle class="box" cx="${X(s.arm.elbow.x)}" cy="${Y(s.arm.elbow.y)}" r="5"/><circle class="fill-ink" cx="${X(s.arm.hand.x)}" cy="${Y(s.arm.hand.y)}" r="4"/>` : ''}
      <circle class="box" cx="150" cy="260" r="6"/><path class="line" d="M${X(a.x) - 6} ${Y(a.y) - 6} l12 12 m0 -12 l-12 12"/>
      <text class="dim" x="8" y="18">cross: the target</text></svg>`;
    const out = $('#at-status');
    out.textContent = !s.arm ? `Refused: (${a.x}, ${a.y}) is ${Math.hypot(a.x, a.y).toFixed(2)} cm away, and the arm only reaches from 5 to 35 cm.`
      : `Target (${a.x}, ${a.y}): θ₁ = ${s.angles!.t1.toFixed(1)}°, θ₂ = ${s.angles!.t2.toFixed(1)}°.${s.reachable ? '' : ` Out of reach, but clamping answered anyway: the hand is ${s.miss!.toFixed(1)} cm from the target.`}${low ? ' The arm goes through the table.' : ''}`;
    out.className = `status ${s.reachable && !low ? 'good' : 'bad'}`;
  };
  for (const id of ['at-x', 'at-y']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  onSeg($('#at-elbow'), (v) => { elbow = v as Ask['elbow']; });
  onSeg($('#at-reach'), (v) => { clamp = v === 'clamp'; });
  paint(read());
  const pass = missions(el, 'arm-target', tasks);
  $('#at-go').addEventListener('click', () => { paint(read()); met(read()).forEach(pass); });
}
