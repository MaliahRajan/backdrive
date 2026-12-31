import { html, onSeg, reducedMotion, seg } from '../dom';
import { drawGrid, drawRobot } from '../logic/flat-draw';
import { MAP } from '../logic/flat';
import { BOXES, GOAL, START, costmap, navigate, type Box } from '../logic/nav';
import { met, tasks } from '../goals/map-nav';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('nav-radius', 'Robot radius written in the settings (the robot is really 15 cm)', [['5', 'Radius 5 cm'], ['15', '15 cm'], ['30', '30 cm']], '15')}
    ${seg('nav-inflate', 'Inflation', [['on', 'Inflation on'], ['off', 'Inflation off']], 'on')}
    ${seg('nav-box', 'What is in the flat', [['none', 'No box'], ['open', 'Box in the right room'], ['doorway', 'Box fills doorway'], ['gone', 'Box gone, still on costmap']], 'none')}
    ${seg('nav-recover', 'Recoveries', [['off', 'No recoveries'], ['on', 'Clear and wait']], 'off')}
    <p><button type="button" class="btn" id="nav-start">Activate the servers</button> <button type="button" class="btn" id="nav-go">Send the goal</button></p>
    <div class="draw" id="nav-view"></div><p class="status" role="status" id="nav-status"></p>`);
  const s = { radius: 15, inflate: true, box: 'none' as Box, recover: false, active: false, sent: false };
  const paint = (note = '') => {
    const size = 22, t = s.sent ? navigate(s) : null;
    const seen = t ? t.seen : new Set(s.box === 'gone' ? BOXES.doorway.map(([c, r]) => r * 24 + c) : []);
    const costs = costmap(seen, s.radius, s.inflate);
    const shade = costs.map((v, i) => (v > 0 && MAP[Math.floor(i / 24)]![i % 24] !== '#' ? `<rect class="fill-accent" x="${(i % 24) * size}" y="${Math.floor(i / 24) * size}" width="${size}" height="${size}" opacity="${(v >= 253 ? 0.4 : (0.3 * v) / 253).toFixed(3)}"/>` : '')).join('');
    const boxes = BOXES[s.box].map(([c, r]) => `<rect class="second" x="${c * size + 3}" y="${r * size + 3}" width="${size - 6}" height="${size - 6}"/>`).join('');
    const mid = (v: number) => (v + 0.5) * size;
    const path = t && t.path.length > 1 ? `<path class="line" d="${t.path.map(([c, r], i) => `${i ? 'L' : 'M'}${mid(c)} ${mid(r)}`).join('')}"/>` : '';
    const dot = (p: number[], label: string) => `<circle class="box" cx="${mid(p[0]!)}" cy="${mid(p[1]!)}" r="9"/><text x="${mid(p[0]!)}" y="${mid(p[1]!) + 4}" text-anchor="middle">${label}</text>`;
    $('#nav-view').innerHTML = `<svg viewBox="0 0 ${24 * size} ${16 * size}" role="img" aria-label="The costmap of the flat, shaded where driving is forbidden or dear, with the driven path">${drawGrid(MAP, size)}${shade}${boxes}${path}${drawRobot((t ? t.path : [START]).map(([c, r]) => [mid(c), mid(r)]), 0.75 * size, reducedMotion())}${dot(START, 'S')}${dot(GOAL, 'G')}</svg>`;
    const out = $('#nav-status');
    out.textContent = note || (t ? `${t.log.join('; ')}. Squares driven: ${t.path.length - 1}. ${t.scraped ? 'The robot SCRAPED something.' : 'Nothing was touched.'}` : s.active ? 'Servers active. Send the goal.' : 'Servers not active yet.');
    out.className = `status ${t ? (t.arrived && !t.scraped ? 'good' : 'bad') : ''}`;
  };
  const change = () => { s.sent = false; paint(); };
  onSeg($('#nav-radius'), (v) => { s.radius = Number(v); change(); });
  onSeg($('#nav-inflate'), (v) => { s.inflate = v === 'on'; change(); });
  onSeg($('#nav-box'), (v) => { s.box = v as Box; change(); });
  onSeg($('#nav-recover'), (v) => { s.recover = v === 'on'; change(); });
  $('#nav-start').addEventListener('click', () => { s.active = true; paint(); });
  $('#nav-go').addEventListener('click', () => { s.sent = s.active; paint(s.active ? '' : 'Goal rejected: the servers are not active.'); });
  paint();
  const pass = missions(el, 'map-nav', tasks);
  onAct(el, () => met(s).forEach(pass));
}
