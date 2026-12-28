import { html, onSeg, seg, slider } from '../dom';
import { BOX_WIDTH, cycle, FINGER, GAP_TO_NEIGHBOUR, type Outcome } from '../logic/pick';
import { met, tasks, type CycleState } from '../goals/grp-cycle';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('grpy-error', 'Camera error, towards the neighbour (mm)', -12, 12, 2, 0)}${slider('grpy-opening', 'Jaw opening before closing (mm)', 44, 80, 2, 60)}
    ${slider('grpy-squeeze', 'Squeeze by each jaw (N)', 2, 8, 0.5, 4)}
    ${seg('grpy-accel', 'Speed of moves', [['1', 'Slow, 1 m/s²'], ['8', 'Fast, 8 m/s²']], '1')}
    ${seg('grpy-box', 'Box on the table', [['yes', 'Box there'], ['no', 'Box missing']], 'yes')}
    ${seg('grpy-checks', 'Checks', [['on', 'Checks on'], ['off', 'Checks off']], 'on')}
    <button class="btn dark" type="button" id="grpy-go">Run cycle</button>
    <div class="draw" id="grpy-view"></div><p class="status" role="status" id="grpy-status"></p>`);
  const state: CycleState = { error: 0, opening: 60, squeeze: 4, accel: 1, box: true, checks: true, pressed: false };
  const X = (mm: number) => 250 + mm * 4;
  const paint = () => {
    const { error, opening, box } = state;
    const inner = [error - opening / 2, error + opening / 2];
    const next = BOX_WIDTH / 2 + GAP_TO_NEIGHBOUR;
    $('#grpy-view').innerHTML = `<svg viewBox="0 0 540 190" role="img" aria-label="The box, its neighbour and where the two open fingers come down">
      <line class="axis" x1="20" x2="520" y1="160" y2="160"/>
      ${box ? `<rect class="soft" x="${X(-BOX_WIDTH / 2)}" y="${160 - 80}" width="${BOX_WIDTH * 4}" height="80"/><text x="${X(0)}" y="125" text-anchor="middle">box</text>` : ''}
      <rect class="box" x="${X(next)}" y="80" width="60" height="80"/><text class="dim" x="${X(next) + 30}" y="125" text-anchor="middle">next</text>
      <rect class="fill-ink" x="${X(inner[0]! - FINGER)}" y="20" width="${FINGER * 4}" height="80"/><rect class="fill-ink" x="${X(inner[1]!)}" y="20" width="${FINGER * 4}" height="80"/>
      <text class="dim" x="20" y="182">seen from the front, fingers coming down</text></svg>`;
  };
  const say = (text: string, cls = '') => { $('#grpy-status').textContent = text; $('#grpy-status').className = `status ${cls}`; };
  const changed = () => { state.pressed = false; paint(); say('Press Run cycle.'); };
  for (const key of ['error', 'opening', 'squeeze'] as const) {
    $<HTMLInputElement>(`#grpy-${key}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#grpy-${key}-out`).textContent = String(state[key]);
      changed();
    });
  }
  onSeg($('#grpy-accel'), (v) => { state.accel = Number(v); changed(); });
  onSeg($('#grpy-box'), (v) => { state.box = v === 'yes'; changed(); });
  onSeg($('#grpy-checks'), (v) => { state.checks = v === 'on'; changed(); });
  changed();
  const pass = missions(el, 'grp-cycle', tasks);
  const COLLIDED: Outcome[] = ['hit the neighbour', 'finger hit the box'];
  $('#grpy-go').addEventListener('click', () => {
    state.pressed = true;
    const { log, result } = cycle(state);
    const note = COLLIDED.includes(result) && !state.checks ? ' Nothing noticed, so on a real arm it would keep pushing.' : '';
    say(`${log.join(' > ')}. What happened: ${result}.${note}`, result === 'placed' ? 'good' : 'bad');
    met(state).forEach(pass);
  });
}
