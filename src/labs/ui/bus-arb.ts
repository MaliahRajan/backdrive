import { nodes } from '../el-scene';
import { scene } from '../scene';
import { html } from '../dom';
import { arbitrate, bits11 } from '../logic/canbus';
import { met, tasks } from '../goals/bus-arb';
import { missions } from '../missions';

const NODES = ['Left wheel', 'Right wheel', 'Battery'];
const IDS = [0x010, 0x080, 0x100, 0x101, 0x120, 0x200, 0x400, 0x7ff];
const START = [0x100, 0x200, 0x400];
const hex = (n: number) => `0x${n.toString(16).toUpperCase().padStart(3, '0')}`;

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    <div class="lab-cols">${NODES.map((name, i) => `<label>${name} identifier<br><select id="ba-${i}">${IDS.map((v) => `<option value="${v}" ${v === START[i] ? 'selected' : ''}>${hex(v)}</option>`).join('')}</select></label>`).join('')}</div>
    <p><button class="btn dark small" type="button" id="ba-go">All three start at once</button></p>
    <div class="draw" id="ba-view"></div>
    <p class="status" role="status" id="ba-status">Choose identifiers, then start.</p>`);
  const read = () => NODES.map((_, i) => Number($<HTMLSelectElement>(`#ba-${i}`).value));
  const show = scene(el, $('#ba-view'));
  const idle = () => show(1, (t) => nodes(null, [], [], t));
  const clear = () => {
    idle();
    $('#ba-view').innerHTML = '';
    const out = $('#ba-status');
    out.textContent = 'Choose identifiers, then start.';
    out.className = 'status';
  };
  NODES.forEach((_, i) => $(`#ba-${i}`).addEventListener('change', clear));
  const pass = missions(el, 'bus-arb', tasks);
  idle();
  $('#ba-go').addEventListener('click', () => {
    const ids = read();
    const { bus, lostAt } = arbitrate(ids);
    show(11 / 3, (t) => nodes(ids.map(bits11), lostAt, bus, t));
    const row = (y: number, name: string, cells: string[]) =>
      `<text x="100" y="${y}" text-anchor="end">${name}</text>${cells.map((c, i) => `<text x="${124 + i * 38}" y="${y}" text-anchor="middle">${c}</text>`).join('')}`;
    $('#ba-view').innerHTML = `<svg viewBox="0 0 540 150" role="img" aria-label="The eleven identifier bits each node sends, and the level on the bus">
      ${NODES.map((name, n) => row(24 + n * 28, name, bits11(ids[n]!).map((b, i) => (lostAt[n] !== null && i > lostAt[n]! ? '·' : String(b))))
        + (lostAt[n] === null ? '' : `<rect class="axis" x="${108 + lostAt[n]! * 38}" y="${8 + n * 28}" width="32" height="22" rx="4" fill="none"/>`)).join('')}
      <line class="axis" x1="20" x2="520" y1="98" y2="98"/>
      ${row(118, 'On the bus', bus.map(String))}
      <text class="dim" x="20" y="142">Box: the bit at which a node lost. Dots: it is silent and listening.</text></svg>`;
    // Play the rest out: remove the winner and let the others try again.
    const order: string[] = [];
    let left = ids.map((id, n) => ({ id, name: NODES[n]! }));
    while (left.length) {
      const w = arbitrate(left.map((x) => x.id)).winners;
      order.push(w.map((i) => left[i]!.name).join(' and '));
      left = left.filter((_, i) => !w.includes(i));
    }
    const clash = new Set(ids).size < ids.length;
    const out = $('#ba-status');
    out.textContent = clash
      ? `Two nodes share an identifier, so arbitration cannot separate them. Order: ${order.join(', then ')}. Nodes named together both believe they have won, and different data would then cause an error.`
      : `Order of sending: ${order.join(', then ')}.`;
    out.className = `status ${clash ? 'bad' : 'good'}`;
    met({ left: ids[0]!, right: ids[1]!, battery: ids[2]! }).forEach(pass);
  });
}
