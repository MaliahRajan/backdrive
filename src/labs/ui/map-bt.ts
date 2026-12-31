import { html, onSeg, seg } from '../dom';
import { run, type Node } from '../logic/behaviour-tree';
import { cart } from '../scene';
import { met, tasks } from '../goals/map-bt';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('bt-order', 'Order of the two branches', [['battery', 'Battery branch first'], ['deliver', 'Delivery first']], 'deliver')}
    ${seg('bt-root', 'How the top node remembers', [['memory', 'Memory: resume where it was'], ['reactive', 'Reactive: check from the start']], 'memory')}
    ${seg('bt-recover', 'Recovery', [['off', 'No recovery'], ['on', 'Clear the way and retry']], 'off')}
    <p><button type="button" class="btn" id="bt-tick">Tick</button> <button type="button" class="btn" id="bt-battery">Battery drops low</button> <button type="button" class="btn" id="bt-block">Block the way</button> <button type="button" class="btn" id="bt-reset">Start again</button></p>
    <div class="draw" id="bt-view"></div><p class="status" role="status" id="bt-status"></p>`);
  const s = { batteryFirst: false, reactive: false, recover: false, events: '' };
  const paint = () => {
    const r = run(s, s.events), last = r.lines.at(-1);
    let row = 0;
    const draw = (n: Node, depth: number): { svg: string; y: number } => {
      const y = 20 + row++ * 30, x = 16 + depth * 40;
      const label = n.children.length ? `${n.name}${n.reactive ? ' (reactive)' : ''}` : n.name;
      const status = n.status ?? '';
      const kids = n.children.map((c) => draw(c, depth + 1));
      const lines = kids.map((k) => `<path class="axis" d="M${x + 10} ${y + 8}V${k.y}H${x + 36}"/>`).join('');
      return { y, svg: `${lines}<rect class="${status === 'RUNNING' ? 'soft' : 'box'}" x="${x}" y="${y - 12}" width="190" height="24" rx="6"/><text x="${x + 8}" y="${y + 4}">${label}</text><text class="${status === 'FAILURE' ? 't-second' : 't-accent'}" x="${x + 198}" y="${y + 4}">${status}</text>${kids.map((k) => k.svg).join('')}` };
    };
    const tree = draw(r.tree, 0).svg;
    const height = row * 30 + 12;
    const w = r.world;
    const chair = w.blocked ? `<rect class="second" x="${30 + ((w.distance + 0.7) / 5) * 260}" y="100" width="18" height="40"/>` : '';
    const robot = cart(w.distance, 0, 5, 5, `${w.distance} of 5 m, battery ${w.flat ? 'FLAT' : w.low ? 'low' : 'fine'}`).replace('</svg>', `${chair}</svg>`);
    $('#bt-view').innerHTML = `${robot}<svg viewBox="0 0 560 ${height}" role="img" aria-label="The behaviour tree with the result of each node on the last tick">${tree}</svg>`;
    const out = $('#bt-status');
    out.textContent = `Ticks: ${r.lines.length}. Driven ${w.distance} of 5 m. Battery ${w.flat ? 'FLAT' : w.low ? 'low' : 'fine'}. Way ${w.blocked ? 'blocked' : 'clear'}. ${last ? `Last tick: ${last.log.map(([n, st]) => `${n} ${st}`).join(', ')}. The tree returned ${last.status}.` : 'Press Tick.'}`;
    out.className = `status ${w.flat || last?.status === 'FAILURE' ? 'bad' : last?.status === 'SUCCESS' ? 'good' : ''}`;
  };
  const add = (e: string) => { if (s.events.length < 60) s.events += e; paint(); };
  const reset = () => { s.events = ''; paint(); };
  $('#bt-tick').addEventListener('click', () => add('T'));
  $('#bt-battery').addEventListener('click', () => add('B'));
  $('#bt-block').addEventListener('click', () => add('X'));
  $('#bt-reset').addEventListener('click', reset);
  onSeg($('#bt-order'), (v) => { s.batteryFirst = v === 'battery'; reset(); });
  onSeg($('#bt-root'), (v) => { s.reactive = v === 'reactive'; reset(); });
  onSeg($('#bt-recover'), (v) => { s.recover = v === 'on'; reset(); });
  paint();
  const pass = missions(el, 'map-bt', tasks);
  onAct(el, () => met(s).forEach(pass));
}
