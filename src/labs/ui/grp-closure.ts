import { html, slider } from '../dom';
import { closes, coneAngle, contactAngles, halfWidth } from '../logic/grasp';
import { met, tasks, type ClosureState } from '../goals/grp-closure';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('grpc-taper', 'Taper of each side (degrees)', 0, 30, 5, 0)}${slider('grpc-hl', 'Left finger height (mm)', -30, 30, 5, 0)}
    ${slider('grpc-hr', 'Right finger height (mm)', -30, 30, 5, 0)}${slider('grpc-mu', 'Friction coefficient', 0.1, 1, 0.05, 0.3)}
    <button class="btn dark" type="button" id="grpc-go">Test grasp</button>
    <div class="draw" id="grpc-view"></div><p class="status" role="status" id="grpc-status"></p>`);
  const state: ClosureState = { taper: 0, hl: 0, hr: 0, mu: 0.3, pressed: false, failed: [] };
  const X = (mm: number) => 270 + mm * 3, Y = (mm: number) => 125 - mm * 3;
  const paint = () => {
    const { taper, hl, hr, mu, pressed } = state;
    const p = [[-halfWidth(hl, taper), hl], [halfWidth(hr, taper), hr]] as const;
    const half = coneAngle(mu), lean = -taper;
    const cone = (i: number) => [-half, half].map((d) => {
      const a = ((i ? 180 - lean : lean) + d) * Math.PI / 180, [x, y] = p[i]!;
      return `<line class="line dash" x1="${X(x)}" y1="${Y(y)}" x2="${X(x) + 70 * Math.cos(a)}" y2="${Y(y) - 70 * Math.sin(a)}"/>`;
    }).join('');
    const top = halfWidth(35, taper), bottom = halfWidth(-35, taper);
    $('#grpc-view').innerHTML = `<svg viewBox="0 0 540 250" role="img" aria-label="A block seen from the front with two fingertips, their friction cones and the line joining them">
      <path class="soft" d="M${X(-bottom)} ${Y(-35)}L${X(-top)} ${Y(35)}L${X(top)} ${Y(35)}L${X(bottom)} ${Y(-35)}Z"/>
      ${cone(0)}${cone(1)}
      <line class="${pressed && closes(taper, hl, hr, mu) ? 'accent' : 'second'}" x1="${X(p[0][0])}" y1="${Y(p[0][1])}" x2="${X(p[1][0])}" y2="${Y(p[1][1])}"/>
      ${p.map(([x, y]) => `<circle class="fill-ink" cx="${X(x)}" cy="${Y(y)}" r="6"/>`).join('')}</svg>`;
  };
  const say = (text: string, cls = '') => { $('#grpc-status').textContent = text; $('#grpc-status').className = `status ${cls}`; };
  for (const key of ['taper', 'hl', 'hr', 'mu'] as const) {
    $<HTMLInputElement>(`#grpc-${key}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#grpc-${key}-out`).textContent = String(state[key]);
      state.pressed = false;
      paint();
      say('Press Test grasp.');
    });
  }
  paint();
  say('Dashed lines are the edges of each friction cone. Press Test grasp.');
  const pass = missions(el, 'grp-closure', tasks);
  $('#grpc-go').addEventListener('click', () => {
    state.pressed = true;
    paint();
    const [a, b] = contactAngles(state.taper, state.hl, state.hr);
    const ok = closes(state.taper, state.hl, state.hr, state.mu);
    say(`${ok ? 'Force closure' : 'No force closure'}: the line is ${a.toFixed(1)}° and ${b.toFixed(1)}° from the two face normals. The cones reach ${coneAngle(state.mu).toFixed(1)}°.`, ok ? 'good' : 'bad');
    met(state).forEach(pass);
    if (!ok && !state.failed.includes(String(state.taper))) state.failed.push(String(state.taper));
  });
}
