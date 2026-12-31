import { html, onSeg, seg } from '../dom';
import { MAP } from '../logic/flat';
import { drawRobot } from '../logic/flat-draw';
import { BOX, SPOTS, mark, replay, withBox } from '../logic/occupancy';
import { met, tasks } from '../goals/map-occupancy';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('occ-shift', 'What the robot believes about its position', [['0', 'Position right'], ['2', 'Believes it is 40 cm to the right']], '0')}
    ${seg('occ-clamp', 'Limit on certainty', [['on', 'Certainty limited'], ['off', 'No limit (clears the map)']], 'on')}
    <p>${Object.keys(SPOTS).map((k) => `<button type="button" class="btn" data-spot="${k}">Scan from ${k}</button>`).join(' ')}</p>
    <p><button type="button" class="btn" id="occ-box">Put the box in</button> <button type="button" class="btn" id="occ-reset">Clear the map</button></p>
    <div class="draw" id="occ-view"></div><p class="status" role="status" id="occ-status"></p>`);
  let history: string[] = [], clamp = true, shift = '0';
  const paint = () => {
    const r = replay(history, clamp), s = 11;
    const draw = (ox: number, cell: (c: number, row: number) => string) => MAP.map((line, row) => [...line].map((_, c) => {
      const m = cell(c, row);
      return `<rect class="${m === '.' ? 'box' : 'fill-ink'}" x="${ox + c * s}" y="${18 + row * s}" width="${s}" height="${s}" opacity="${m === '?' ? 0.2 : 1}"/>`;
    }).join('')).join('');
    const world = withBox(r.box);
    const last = [...history].reverse().find((h) => h !== 'box')?.[0] ?? 'A';
    const [col, at] = SPOTS[last as keyof typeof SPOTS];
    const robot = drawRobot([[(col + 0.5) * s, 18 + (at + 0.5) * s]], 8);
    const spots = Object.entries(SPOTS).map(([k, [c, row]]) => `<circle class="fill-accent" cx="${(c + 0.5) * s}" cy="${18 + (row + 0.5) * s}" r="7"/><text x="${(c + 0.5) * s}" y="${18 + (row + 0.5) * s - 10}" text-anchor="middle">${k}</text>`).join('');
    $('#occ-view').innerHTML = `<svg viewBox="0 0 560 200" role="img" aria-label="The real flat on the left and the robot's map on the right, where ${r.right} squares are known and right and ${r.wrong} are wrong">
      <text class="dim" x="132" y="12" text-anchor="middle">the real flat</text>${draw(0, (c, row) => world[row]![c]!)}${spots}${robot}
      <text class="dim" x="428" y="12" text-anchor="middle">the robot's map</text>${draw(296, (c, row) => mark(r.grid, c, row))}
      <rect class="line" x="${296 + BOX[0] * s}" y="${18 + BOX[1] * s}" width="${s}" height="${s}" fill="none"/></svg>`;
    $('#occ-box').textContent = r.box ? 'Take the box out' : 'Put the box in';
    const out = $('#occ-status');
    out.textContent = `Known and right: ${r.right}. Wrong: ${r.wrong}. Unknown: ${MAP.length * MAP[0]!.length - r.right - r.wrong}. The box square reads ${{ '#': 'occupied', '.': 'free', '?': 'unknown' }[mark(r.grid, ...BOX)]}.`;
    out.className = `status ${r.wrong ? 'bad' : 'good'}`;
  };
  el.querySelectorAll<HTMLButtonElement>('button[data-spot]').forEach((b) => b.addEventListener('click', () => { history.push(b.dataset.spot! + shift); paint(); }));
  onSeg($('#occ-shift'), (v) => { shift = v; });
  onSeg($('#occ-clamp'), (v) => { clamp = v === 'on'; history = []; paint(); });
  $('#occ-box').addEventListener('click', () => { history.push('box'); paint(); });
  $('#occ-reset').addEventListener('click', () => { history = []; paint(); });
  paint();
  const pass = missions(el, 'map-occupancy', tasks);
  onAct(el, () => met({ history, clamp }).forEach(pass));
}
