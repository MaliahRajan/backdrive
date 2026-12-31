import { html, onSeg, seg, slider } from '../dom';
import { G, lift, OBJECTS, OPENING, suctionForce, type ObjectId, type Result, type Tool } from '../logic/grip';

const WORDS: Record<Result, string> = {
  held: 'Held.', slipped: 'Slipped: friction was too small.', damaged: 'Damaged: the squeeze was more than the object can bear.',
  'too wide': `Too wide: the jaws open ${OPENING} mm.`, 'came off': 'Came off: the suction was too weak.', 'no seal': 'No seal: air leaks through the object.',
};

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('wbg-object', 'Object', (Object.keys(OBJECTS) as ObjectId[]).map((k) => [k, OBJECTS[k].name]), 'box')}
    ${seg('wbg-tool', 'Tool', [['jaws', 'Hard jaws'], ['soft', 'Soft-padded jaws'], ['suction', 'Suction cup']], 'jaws')}
    ${slider('wbg-force', 'Squeeze by each jaw (N)', 0.5, 120, 0.5, 6)}${slider('wbg-kpa', 'Suction pressure difference (kPa)', 5, 80, 5, 40)}${slider('wbg-accel', 'Upward acceleration (m/s²)', 0, 20, 0.5, 0)}
    <div class="draw" id="wbg-view"></div>
    <p><button type="button" class="btn dark" id="wbg-go">Lift</button></p>
    <div class="table-wrap"><table><caption>The sums for this lift</caption><tbody id="wbg-sums"></tbody></table></div>
    <p class="status" role="status" id="wbg-status"></p>`);
  let object: ObjectId = 'box', tool: Tool = 'jaws';
  const value = (id: string) => Number($<HTMLInputElement>(`#wbg-${id}`).value);
  /** The gripper over the object; after a lift, what happened to them. */
  const draw = (result?: Result) => {
    const o = OBJECTS[object];
    const w = o.width * 1.6, wide = tool !== 'suction' && o.width > OPENING;
    const gap = Math.min(o.width, OPENING) * 1.6, top = wide ? 30 : 60;
    const jaws = tool === 'suction'
      ? `<line class="line" x1="270" x2="270" y1="0" y2="98"/><path class="soft" d="M254 98L286 98L296 116L244 116Z"/>`
      : `<line class="line" x1="270" x2="270" y1="0" y2="${top}"/><line class="line" x1="${270 - gap / 2 - 12}" x2="${270 + gap / 2 + 12}" y1="${top}" y2="${top}"/>
        ${[-1, 1].map((side) => `<rect class="${tool === 'soft' ? 'soft' : 'box'}" x="${270 + side * (gap / 2) - (side < 0 ? 12 : 0)}" y="${top}" width="12" height="${wide ? 70 : 100}"/>`).join('')}`;
    const thing = `<rect class="box" x="${270 - w / 2}" y="116" width="${w}" height="48" rx="${object === 'egg' || object === 'bag' ? 24 : 4}"/>
      ${result === 'damaged' ? '<path class="accent" d="M262 116L276 130L264 142L278 164" fill="none"/>' : ''}`;
    const up = result === 'held' ? 'rise' : result === 'slipped' || result === 'came off' ? 'slip' : '';
    $('#wbg-view').innerHTML = `<svg viewBox="0 0 540 200" role="img" aria-label="${o.name} and the chosen tool${result ? `: ${result}` : ''}">
      <line class="axis" x1="20" x2="520" y1="164" y2="164"/>
      <g class="${result && result !== 'damaged' && result !== 'too wide' ? 'rise' : ''}">${jaws}</g><g class="${up}">${thing}</g>
      <text class="dim" x="20" y="190">${o.name}: ${o.mass} kg, ${o.width} mm wide</text></svg>`;
  };
  const paint = () => {
    const o = OBJECTS[object];
    draw();
    const need = o.mass * (G + value('accel'));
    const have = tool === 'suction' ? suctionForce(value('kpa')) * o.seal : 2 * (tool === 'jaws' ? 0.5 : 0.8) * value('force');
    const rows = [['Force needed: mass × (gravity + acceleration)', `${need.toFixed(2)} N`], [tool === 'suction' ? 'Suction: pressure × cup area × share that survives leaks' : 'Friction: 2 pads × friction × squeeze', `${have.toFixed(2)} N`], ['Margin', `${(have / need).toFixed(1)}×`]];
    if (tool !== 'suction') rows.push(['Squeeze that damages it', `over ${o.limit * (tool === 'soft' ? 3 : 1)} N`]);
    $('#wbg-sums').innerHTML = rows.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('');
    for (const id of ['force', 'kpa', 'accel']) $(`#wbg-${id}-out`).textContent = String(value(id));
    $('#wbg-status').textContent = `${o.name}, ${o.mass} kg and ${o.width} mm wide. Press Lift to try it.`;
    $('#wbg-status').className = 'status';
  };
  onSeg($('#wbg-object'), (v) => { object = v as ObjectId; paint(); });
  onSeg($('#wbg-tool'), (v) => { tool = v as Tool; paint(); });
  for (const id of ['force', 'kpa', 'accel']) $(`#wbg-${id}`).addEventListener('input', paint);
  $('#wbg-go').addEventListener('click', () => {
    const result = lift({ object, tool, force: value('force'), kpa: value('kpa'), accel: value('accel') });
    draw(result);
    $('#wbg-status').textContent = WORDS[result];
    $('#wbg-status').className = `status ${result === 'held' ? 'good' : 'bad'}`;
  });
  paint();
}
