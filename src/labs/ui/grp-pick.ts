import { html, onSeg, seg, slider } from '../dom';
import { lift, OBJECTS, type ObjectId, type Result, type Tool } from '../logic/grip';
import { met, tasks, type PickState } from '../goals/grp-pick';
import { missions } from '../missions';

const WORDS: Record<Result, string> = {
  held: 'Held. The object goes up with the gripper.',
  slipped: 'Slipped. Friction on the two pads was less than the object needed.',
  damaged: 'Damaged. The squeeze was more than the object can bear.',
  'too wide': 'The jaws open only 80 mm, and this object is wider.',
  'came off': 'Came off. The pressure difference times the cup area was too small.',
  'no seal': 'No seal. Air leaks through the object, so little pressure difference builds up.',
};

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('grpk-object', 'Object', (Object.keys(OBJECTS) as ObjectId[]).map((k) => [k, OBJECTS[k].name]), 'box')}
    ${seg('grpk-tool', 'Tool', [['jaws', 'Hard jaws'], ['soft', 'Soft-padded jaws'], ['suction', 'Suction cup']], 'jaws')}
    ${slider('grpk-force', 'Squeeze by each jaw (N)', 0.5, 20, 0.5, 6)}${slider('grpk-kpa', 'Pressure difference for suction (kPa)', 5, 80, 5, 40)}
    ${seg('grpk-accel', 'Upward acceleration', [['0', 'Held still'], ['2', '2 m/s²'], ['5', '5 m/s²'], ['10', '10 m/s²']], '0')}
    <button class="btn dark" type="button" id="grpk-go">Lift</button>
    <div class="draw" id="grpk-view"></div><p class="status" role="status" id="grpk-status"></p>`);
  const state: PickState = { object: 'box', tool: 'jaws', force: 6, kpa: 40, accel: 0, pressed: false, failed: [] };
  const paint = (result?: Result) => {
    const o = OBJECTS[state.object];
    const w = o.width * 1.6, up = result === 'held' ? 40 : 0, y = 130 - up;
    const wide = state.tool !== 'suction' && o.width > 80;
    const gap = state.tool === 'suction' ? 0 : Math.min(o.width, 80) * 1.6;
    // Jaws too narrow for the object stay above it.
    const top = wide ? 20 : 50 - up;
    const tool = state.tool === 'suction'
      ? `<line class="line" x1="270" x2="270" y1="10" y2="${y - 26}"/><path class="soft" d="M254 ${y - 26}L286 ${y - 26}L294 ${y - 10}L246 ${y - 10}Z"/>`
      : `<line class="line" x1="270" x2="270" y1="6" y2="${top}"/><line class="line" x1="${270 - gap / 2 - 8}" x2="${270 + gap / 2 + 8}" y1="${top}" y2="${top}"/>
        ${[-1, 1].map((side) => `<rect class="${state.tool === 'soft' ? 'soft' : 'box'}" x="${270 + side * (gap / 2) - (side < 0 ? 12 : 0)}" y="${top}" width="12" height="${wide ? y - 12 - top : 96}"/>`).join('')}`;
    $('#grpk-view').innerHTML = `<svg viewBox="0 0 540 190" role="img" aria-label="${o.name} and the chosen tool${result ? `: ${result}` : ''}">
      <line class="axis" x1="20" x2="520" y1="164" y2="164"/>
      <rect class="${result === 'damaged' ? 'box dash' : 'box'}" x="${270 - w / 2}" y="${y - 10}" width="${w}" height="44" rx="${state.object === 'egg' || state.object === 'bag' ? 22 : 3}"/>
      ${tool}<text class="dim" x="20" y="182">${o.name}: ${o.mass} kg, ${o.width} mm wide</text></svg>`;
  };
  const say = (text: string, cls = '') => { $('#grpk-status').textContent = text; $('#grpk-status').className = `status ${cls}`; };
  const changed = () => { state.pressed = false; paint(); say('Press Lift to try it.'); };
  onSeg($('#grpk-object'), (v) => { state.object = v as ObjectId; changed(); });
  onSeg($('#grpk-tool'), (v) => { state.tool = v as Tool; changed(); });
  onSeg($('#grpk-accel'), (v) => { state.accel = Number(v); changed(); });
  for (const key of ['force', 'kpa'] as const) {
    $<HTMLInputElement>(`#grpk-${key}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#grpk-${key}-out`).textContent = String(state[key]);
      changed();
    });
  }
  changed();
  const pass = missions(el, 'grp-pick', tasks);
  $('#grpk-go').addEventListener('click', () => {
    state.pressed = true;
    const result = lift(state);
    paint(result);
    say(WORDS[result], result === 'held' ? 'good' : 'bad');
    met(state).forEach(pass);
    if (result !== 'held') state.failed.push(`${state.object}:${state.tool}`);
  });
}
