import { html, onSeg, seg, slider } from '../dom';
import { BASE, EDGE, FAR, NEAR, park } from '../logic/arm-base';
import { met, tasks, type BaseState } from '../goals/arm-base';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('armb-standoff', 'Aim to stop this far from the box (m)', 0.15, 0.5, 0.01, 0.35)}${slider('armb-heading', 'Heading error, up to (degrees)', 0, 10, 1, 3)}
    ${seg('armb-tol', 'Parking error in each direction', [['0.02', '±2 cm'], ['0.05', '±5 cm'], ['0.1', '±10 cm']], '0.05')}
    ${seg('armb-look', 'After parking', [['no', 'Use the old box position'], ['yes', 'Look again']], 'no')}
    <button class="btn dark" type="button" id="armb-go">Drive 50 times</button>
    <div class="draw" id="armb-view"></div><p class="status" role="status" id="armb-status"></p>`);
  const state: BaseState = { standoff: 0.35, heading: 3, tolerance: 0.05, look: false, run: false };
  const S = 400, X = (m: number) => 270 + m * S, Y = (ahead: number) => 40 + ahead * S; // box at the top, robot below
  const paint = (run: boolean) => {
    const { standoff } = state;
    const marks = run ? park(state).list.map((d) => `<circle class="${d.result === 'grasp' ? 'fill-ink' : d.result === 'hit' ? 'soft' : 'box'}" cx="${X(d.ex).toFixed(1)}" cy="${Y(standoff + d.ey).toFixed(1)}" r="${d.result === 'hit' ? 6 : 4}"/>`).join('') : '';
    $('#armb-view').innerHTML = `<svg viewBox="0 0 540 320" role="img" aria-label="The table edge, the box and where the arm's shoulder ended up on each drive">
      <line class="line" x1="60" x2="480" y1="${Y(EDGE)}" y2="${Y(EDGE)}"/><text class="dim" x="62" y="${Y(EDGE) - 8}">table edge</text>
      <rect class="soft" x="${X(0) - 8}" y="${Y(0) - 8}" width="16" height="16"/><text x="${X(0) + 14}" y="${Y(0) + 4}">box</text>
      <circle class="line dash" cx="${X(0)}" cy="${Y(0)}" r="${FAR * S}" fill="none"/><circle class="axis" cx="${X(0)}" cy="${Y(0)}" r="${NEAR * S}" fill="none"/>
      <line class="axis" x1="60" x2="480" y1="${Y(EDGE + BASE)}" y2="${Y(EDGE + BASE)}"/><text class="dim" x="62" y="${Y(EDGE + BASE) + 14}">closest safe</text>
      <circle class="line" cx="${X(0)}" cy="${Y(standoff)}" r="${BASE * S}" fill="none"/>${marks}
      <text class="dim" x="478" y="210" text-anchor="end">dashed: reach</text></svg>`;
  };
  const say = (text: string, cls = '') => { $('#armb-status').textContent = text; $('#armb-status').className = `status ${cls}`; };
  const changed = () => { state.run = false; paint(false); say('Press Drive 50 times.'); };
  for (const key of ['standoff', 'heading'] as const) {
    $<HTMLInputElement>(`#armb-${key}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#armb-${key}-out`).textContent = String(state[key]);
      changed();
    });
  }
  onSeg($('#armb-tol'), (v) => { state.tolerance = Number(v); changed(); });
  onSeg($('#armb-look'), (v) => { state.look = v === 'yes'; changed(); });
  changed();
  const pass = missions(el, 'arm-base', tasks);
  $('#armb-go').addEventListener('click', () => {
    state.run = true;
    paint(true);
    const r = park(state);
    say(`Of 50 drives: ${r.hit} hit the table, ${r.reach} had the box within reach, ${r.grasp} grasped it. Filled dots are grasps.`, r.grasp >= 48 ? 'good' : 'bad');
    met(state).forEach(pass);
  });
}
