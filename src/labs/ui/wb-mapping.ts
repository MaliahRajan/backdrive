import { html, onSeg, seg, slider } from '../dom';
import { CELL } from '../logic/flat';
import { random } from '../logic/nav-rrt';
import { ahead, COLS, patrol, ROOMS, ROWS, score, state, sweep, turned, type Bot, type Cells, type RoomId } from '../logic/workbench';

const K = 22;
const HOME: Bot = { x: 50, y: 50, heading: 0 };

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('wbm-room', 'Room', (Object.keys(ROOMS) as RoomId[]).map((k) => [k, ROOMS[k].name]), 'office')}
    <p><button type="button" class="btn dark" id="wbm-auto" aria-pressed="false">Drive by itself</button>
      <button type="button" class="btn" id="wbm-left">Turn left</button> <button type="button" class="btn" id="wbm-forward">Forward</button> <button type="button" class="btn" id="wbm-right">Turn right</button>
      <button type="button" class="btn" id="wbm-reset">Clear the map</button></p>
    ${slider('wbm-noise', 'Range error (cm)', 0, 30, 2, 0)}
    <p class="label">The room, and what the lidar sees now</p>
    <div class="draw" id="wbm-world"></div>
    <dl class="cards"><div><dt>Mapped</dt><dd id="wbm-mapped"></dd></div><div><dt>Squares wrong</dt><dd id="wbm-wrong"></dd></div></dl>
    <p class="label">The map the robot has built. Shaded is unknown, dark is wall.</p>
    <div class="draw" id="wbm-map"></div>
    <p class="status" role="status" id="wbm-status"></p>`);
  let room: RoomId = 'office', bot = { ...HOME }, cells: Cells = new Map(), next = random(7), timer = 0;
  const s = K / CELL;
  const robot = () => `<circle class="box" cx="${bot.x * s}" cy="${bot.y * s}" r="9"/><line class="accent" x1="${bot.x * s}" y1="${bot.y * s}" x2="${bot.x * s + 16 * Math.cos((bot.heading * Math.PI) / 180)}" y2="${bot.y * s + 16 * Math.sin((bot.heading * Math.PI) / 180)}"/>`;
  const rect = (c: number, r: number, cls: string) => `<rect class="${cls}" style="stroke:none" x="${c * K}" y="${r * K}" width="${K}" height="${K}"/>`;
  const svg = (label: string, body: string) => `<svg viewBox="0 0 ${COLS * K} ${ROWS * K}" role="img" aria-label="${label}">${body}<rect class="line" width="${COLS * K}" height="${ROWS * K}"/></svg>`;
  const paint = (announce = true) => {
    const { map } = ROOMS[room];
    const hits = sweep(map, cells, bot, Number($<HTMLInputElement>('#wbm-noise').value), next);
    const walls = map.map((line, r) => [...line].map((m, c) => (m === '#' ? rect(c, r, 'fill-ink') : '')).join('')).join('');
    $('#wbm-world').innerHTML = svg('The room from above with the robot and its lidar beams', `${walls}
      <path class="line" style="opacity:.35" d="${hits.map((h) => `M${bot.x * s} ${bot.y * s}L${(h.x * s).toFixed(1)} ${(h.y * s).toFixed(1)}`).join('')}" fill="none"/>${robot()}`);
    let grid = '';
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const v = state(cells, c, r); grid += rect(c, r, v === '#' ? 'fill-ink' : v === '.' ? 'box' : 'soft'); }
    $('#wbm-map').innerHTML = svg('The occupancy map built so far', `${grid}${robot()}`);
    const { mapped, wrong } = score(map, cells);
    $('#wbm-mapped').textContent = `${mapped}%`;
    $('#wbm-wrong').textContent = String(wrong);
    // While it drives by itself, the text would be read out many times a second.
    $('#wbm-status').setAttribute('aria-live', announce ? 'polite' : 'off');
    $('#wbm-status').textContent = `${mapped}% of the room mapped, ${wrong} ${wrong === 1 ? 'square' : 'squares'} wrong.`;
  };
  const stop = () => { clearInterval(timer); timer = 0; $('#wbm-auto').setAttribute('aria-pressed', 'false'); $('#wbm-auto').textContent = 'Drive by itself'; };
  const drive = (to: Bot | null) => {
    stop();
    if (to) { bot = to; paint(); } else $('#wbm-status').textContent = 'A wall is in the way. Turn first.';
  };
  const reset = () => { stop(); bot = { ...HOME }; cells = new Map(); next = random(7); paint(); };
  $('#wbm-forward').addEventListener('click', () => drive(ahead(ROOMS[room].map, bot)));
  $('#wbm-left').addEventListener('click', () => drive(turned(bot, -45)));
  $('#wbm-right').addEventListener('click', () => drive(turned(bot, 45)));
  $('#wbm-reset').addEventListener('click', reset);
  $('#wbm-auto').addEventListener('click', () => {
    if (timer) { stop(); paint(); return; }
    $('#wbm-auto').setAttribute('aria-pressed', 'true');
    $('#wbm-auto').textContent = 'Stop';
    timer = window.setInterval(() => { bot = patrol(ROOMS[room].map, bot, next); paint(false); }, 200);
  });
  onSeg($('#wbm-room'), (v) => { room = v as RoomId; reset(); });
  $<HTMLInputElement>('#wbm-noise').addEventListener('input', (e) => { $('#wbm-noise-out').textContent = (e.target as HTMLInputElement).value; });
  paint();
}
