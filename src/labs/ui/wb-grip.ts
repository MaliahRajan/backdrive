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
    <p><button type="button" class="btn dark" id="wbg-go">Lift</button></p>
    <div class="table-wrap"><table><caption>The sums for this lift</caption><tbody id="wbg-sums"></tbody></table></div>
    <p class="status" role="status" id="wbg-status"></p>`);
  let object: ObjectId = 'box', tool: Tool = 'jaws';
  const value = (id: string) => Number($<HTMLInputElement>(`#wbg-${id}`).value);
  const paint = () => {
    const o = OBJECTS[object];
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
    $('#wbg-status').textContent = WORDS[result];
    $('#wbg-status').className = `status ${result === 'held' ? 'good' : 'bad'}`;
  });
  paint();
}
