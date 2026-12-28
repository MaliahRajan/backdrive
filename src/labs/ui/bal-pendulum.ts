import { html, onSeg, seg, slider } from '../dom';
import { HALF_FOOT, H, run, type Strategy } from '../logic/bal-lip';
import { met, tasks, type Shove } from '../goals/bal-pendulum';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('bp-how', 'How the robot answers', [['none', 'Ankles limp'], ['ankle', 'Ankle controller'], ['step', 'Ankles and one step']], 'none')}
    ${slider('bp-push', 'Push: speed given to the robot (m/s)', 0, 1, 0.05, 0.2)}
    ${slider('bp-step', 'Step length, used only by the third choice (cm)', 0, 30, 1, 0)}
    <button class="btn small dark" type="button" id="bp-go">Push</button>
    ${slider('bp-time', 'Look at time after the push (s)', 0, 1.5, 0.01, 0)}
    <div class="draw" id="bp-view"></div><p class="status" role="status" id="bp-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  let strategy: Strategy = 'none';
  let result = run(0, 'none', 0);
  let pushed = false;
  const S = 500, X = (m: number) => 140 + m * S;
  const paint = () => {
    const at = result.trace[Math.min(Math.round(num('bp-time') * 100), result.trace.length - 1)]!;
    const top = 190 - H * S;
    $('#bp-view').innerHTML = `<svg viewBox="0 0 540 250" role="img" aria-label="Side view: the mass is ${(100 * at.x).toFixed(1)} centimetres ahead of where it started">
      <line class="axis" x1="10" x2="530" y1="190" y2="190"/>
      <rect class="soft" x="${X(at.ankle - HALF_FOOT)}" y="183" width="${2 * HALF_FOOT * S}" height="7" rx="2"/>
      <line class="line" x1="${X(at.ankle)}" y1="186" x2="${X(at.x)}" y2="${top}"/><circle class="box" cx="${X(at.x)}" cy="${top}" r="12"/>
      <circle class="fill-accent" cx="${X(at.xi)}" cy="190" r="6"/>
      <line class="second" x1="${X(at.p)}" x2="${X(at.p)}" y1="215" y2="194"/>
      <text class="dim" x="8" y="232">blue dot: capture point. Orange mark: where the floor pushes.</text>
      <text class="dim" x="8" y="246">t = ${at.t.toFixed(2)} s</text></svg>`;
  };
  paint();
  const status = $('#bp-status');
  status.textContent = 'Choose, then press Push.';
  const changed = () => { pushed = false; result = run(0, 'none', 0); paint(); status.textContent = 'Settings changed. Press Push.'; status.className = 'status'; };
  const pass = missions(el, 'bal-pendulum', tasks);
  for (const id of ['bp-push', 'bp-step']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(num(id)); changed(); });
  $<HTMLInputElement>('#bp-time').addEventListener('input', () => { $('#bp-time-out').textContent = String(num('bp-time')); paint(); });
  onSeg($('#bp-how'), (v) => { strategy = v as Strategy; changed(); });
  $('#bp-go').addEventListener('click', () => {
    const s: Shove = { push: num('bp-push'), strategy, step: num('bp-step'), ran: true };
    result = run(s.push, s.strategy, s.step / 100);
    pushed = true;
    const end = result.trace[result.trace.length - 1]!;
    $<HTMLInputElement>('#bp-time').value = String(end.t);
    $('#bp-time-out').textContent = end.t.toFixed(2);
    paint();
    status.textContent = result.fallen ? `It falls ${end.x > end.ankle ? 'forwards' : 'backwards'}. Move the time slider to watch.` : `It stands after ${end.t.toFixed(1)} s, mass ${(100 * end.x).toFixed(1)} cm ahead of the start. Move the time slider to watch.`;
    status.className = `status ${result.fallen ? 'bad' : 'good'}`;
    if (pushed) met(s).forEach(pass);
  });
}
