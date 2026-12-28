import { html, onSeg, seg, slider } from '../dom';
import { forward } from '../logic/arm';
import { ikRun, type Method } from '../logic/kin-arm';
import { met, tasks, type Tried } from '../goals/kin-ik';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  let method: Method = 'plain';
  let steps = 0;
  const $ = html(el, `${slider('ki-x', 'Target x (cm)', -40, 40, 1, 25)}${slider('ki-y', 'Target y (cm)', -40, 40, 1, 15)}
    ${slider('ki-t1', 'Starting guess θ₁ (°)', -180, 180, 5, 0)}${slider('ki-t2', 'Starting guess θ₂ (°)', -180, 180, 5, 30)}
    ${seg('ki-method', 'Method', [['plain', 'Plain'], ['damped', 'Damped']], 'plain')}
    <button class="btn small dark" type="button" id="ki-one">One step</button> <button class="btn small" type="button" id="ki-many">30 more steps</button>
    <div class="draw" id="ki-view"></div><p class="status" role="status" id="ki-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (): Tried => ({ x: num('#ki-x'), y: num('#ki-y'), t1: num('#ki-t1'), t2: num('#ki-t2'), method, steps });
  const X = (x: number) => 270 + x * 4.3;
  const Y = (y: number) => 200 - y * 4.3;
  const paint = () => {
    const s = read();
    const run = ikRun(s, s.steps);
    const { elbow, hand } = forward(run.t1, run.t2);
    $('#ki-view').innerHTML = `<svg viewBox="0 0 540 400" role="img" aria-label="The arm after ${run.taken} steps and the target">
      <circle class="axis dash" cx="270" cy="200" r="${35 * 4.3}"/><circle class="axis dash" cx="270" cy="200" r="${5 * 4.3}"/>
      <rect class="box" x="${X(s.x) - 6}" y="${Y(s.y) - 6}" width="12" height="12"/>
      <path class="second" d="${run.trail.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('')}"/>
      ${run.trail.map((p) => `<circle class="second" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3"/>`).join('')}
      <path class="accent" d="M270 200L${X(elbow.x)} ${Y(elbow.y)}L${X(hand.x)} ${Y(hand.y)}"/>
      <circle class="box" cx="270" cy="200" r="6"/><circle class="box" cx="${X(elbow.x)}" cy="${Y(elbow.y)}" r="5"/><circle class="fill-ink" cx="${X(hand.x)}" cy="${Y(hand.y)}" r="4"/>
      <text class="dim" x="8" y="18">square: target</text><text class="t-second" x="8" y="36">orange: each guess</text></svg>`;
    const stuck = run.stuck ? ' The arm is exactly straight or folded, so the plain method has no step to take.' : '';
    $('#ki-status').textContent = `Steps taken: ${run.taken}. Angles (${run.t1.toFixed(1)}°, ${run.t2.toFixed(1)}°). Miss ${(run.miss * 10).toFixed(1)} mm.${run.taken ? ` First step turned a joint ${run.first.toFixed(0)}°.` : ''}${stuck}`;
  };
  const restart = () => { steps = 0; paint(); };
  for (const id of ['ki-x', 'ki-y', 'ki-t1', 'ki-t2']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; restart(); });
  onSeg($('#ki-method'), (v) => { method = v as Method; restart(); });
  paint();
  const pass = missions(el, 'kin-ik', tasks);
  const go = (n: number) => { steps += n; paint(); met(read()).forEach(pass); };
  $('#ki-one').addEventListener('click', () => go(1));
  $('#ki-many').addEventListener('click', () => go(30));
}
