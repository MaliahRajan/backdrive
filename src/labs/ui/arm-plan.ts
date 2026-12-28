import { html, onSeg, seg, slider } from '../dom';
import { check, hit, points, POST, REACH, stops, type Q } from '../logic/arm-plan';
import { met, tasks, type PlanState } from '../goals/arm-plan';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('armp-goal', 'Goal pose', [['a', 'Goal A'], ['b', 'Goal B']], 'a')}
    ${seg('armp-via', 'Route', [['no', 'Straight move'], ['yes', 'Through a via pose']], 'no')}
    ${slider('armp-v1', 'Via pose: shoulder angle (degrees)', 0, 180, 5, 90)}${slider('armp-v2', 'Via pose: elbow angle (degrees)', -150, 150, 5, 0)}
    ${seg('armp-step', 'Check step', [['1', '1°'], ['2', '2°'], ['5', '5°'], ['10', '10°'], ['20', '20°'], ['45', '45°']], '5')}
    <button class="btn dark" type="button" id="armp-go">Check the move</button>
    <div class="draw" id="armp-view"></div><p class="status" role="status" id="armp-status"></p>`);
  const state: PlanState = { goal: 'a', via: false, v1: 90, v2: 0, step: 5, pressed: false };
  const X = (m: number) => 135 + m * 340, Y = (m: number) => 170 - m * 340;
  const CX = (q1: number) => 330 + q1, CY = (q2: number) => 165 - q2 / 2;
  let cells = '';
  for (let q1 = 0; q1 < 180; q1 += 4) for (let q2 = -150; q2 < 150; q2 += 6) {
    if (hit([q1 + 2, q2 + 3])) cells += `<line class="second" x1="${CX(q1)}" x2="${CX(q1 + 4)}" y1="${CY(q2 + 3)}" y2="${CY(q2 + 3)}"/>`;
  }
  const arm = (q: Q, cls: string) => `<path class="${cls}" d="${points(q).map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('')}"/>`;
  const paint = (found: Q | null) => {
    const list = stops(state);
    $('#armp-view').innerHTML = `<svg viewBox="0 0 540 266" role="img" aria-label="Left, the arm and a post. Right, the joint space with colliding poses hatched and the route across it">
      <line class="axis" x1="10" x2="260" y1="${Y(0)}" y2="${Y(0)}"/>
      <circle class="fill-ink" cx="${X(POST[0])}" cy="${Y(POST[1])}" r="${REACH * 340}"/><text class="dim" x="${X(POST[0]) + 12}" y="${Y(POST[1]) + 4}">post</text>
      ${list.map((q, i) => arm(q, i === 0 ? 'line' : i === list.length - 1 ? 'accent' : 'line dash')).join('')}
      ${found ? arm(found, 'second') : ''}
      <text class="dim" x="10" y="250">the arm, seen from the side</text>
      <rect class="box" x="${CX(0)}" y="${CY(150)}" width="180" height="150" rx="0"/>${cells}
      <path class="accent" d="${list.map(([a, b], i) => `${i ? 'L' : 'M'}${CX(a)} ${CY(b)}`).join('')}"/>
      ${list.map(([a, b]) => `<circle class="box" cx="${CX(a)}" cy="${CY(b)}" r="4"/>`).join('')}
      ${found ? `<circle class="fill-ink" cx="${CX(found[0]).toFixed(1)}" cy="${CY(found[1]).toFixed(1)}" r="4"/>` : ''}
      <text class="dim" x="${CX(0)}" y="260">shoulder 0° to 180° across</text><text class="dim" x="${CX(0)}" y="80">elbow 150° top, −150° bottom</text></svg>`;
  };
  const say = (text: string, cls = '') => { $('#armp-status').textContent = text; $('#armp-status').className = `status ${cls}`; };
  const changed = () => { state.pressed = false; paint(null); say('Press Check the move.'); };
  for (const key of ['v1', 'v2'] as const) {
    $<HTMLInputElement>(`#armp-${key}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#armp-${key}-out`).textContent = String(state[key]);
      changed();
    });
  }
  onSeg($('#armp-goal'), (v) => { state.goal = v as 'a' | 'b'; changed(); });
  onSeg($('#armp-via'), (v) => { state.via = v === 'yes'; changed(); });
  onSeg($('#armp-step'), (v) => { state.step = Number(v); changed(); });
  changed();
  const pass = missions(el, 'arm-plan', tasks);
  $('#armp-go').addEventListener('click', () => {
    state.pressed = true;
    const found = check(state);
    paint(found);
    say(found ? `The check found a collision with the shoulder at ${found[0].toFixed(0)}° and the elbow at ${found[1].toFixed(0)}°. That pose is drawn in orange.` : `The check, every ${state.step}°, says the move is clear.`, found ? 'bad' : 'good');
    met(state).forEach(pass);
  });
}
