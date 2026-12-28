import { html, onSeg, seg, slider } from '../dom';
import { TOP, WIDTH, drive, limit, radius, type Move, type Rule } from '../logic/wheels';
import { DOCK, SIDE, met, tasks } from '../goals/mov-wheels';
import { missions } from '../missions';

const MOST = 6;

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('mw-l', 'Left wheel speed (m/s)', -0.4, 0.4, 0.01, 0.2)}${slider('mw-r', 'Right wheel speed (m/s)', -0.4, 0.4, 0.01, 0.2)}${slider('mw-t', 'For how long (s)', 0.05, 4, 0.05, 1)}
    ${seg('mw-rule', `Over ${TOP} m/s`, [['scale', 'Slow both wheels'], ['clip', 'Cut each wheel off']], 'scale')}
    <button class="btn small dark" type="button" id="mw-go">Drive this move</button> <button class="btn small" type="button" id="mw-back">Start again</button>
    <div class="draw" id="mw-view"></div><p class="status" role="status" id="mw-status"></p>`);
  let rule: Rule = 'scale';
  let moves: Move[] = [];
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const X = (x: number) => 160 + x * 500;
  const Y = (y: number) => 230 - y * 500;
  const paint = () => {
    const path = drive(moves);
    const end = path.at(-1)!;
    const d = path.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('');
    const h = end.heading;
    const wheel = (side: number) => {
      const x = end.x - (side * WIDTH * Math.sin(h)) / 2, y = end.y + (side * WIDTH * Math.cos(h)) / 2;
      return `<line class="${side > 0 ? 'accent' : 'second'}" x1="${X(x - 0.03 * Math.cos(h))}" y1="${Y(y - 0.03 * Math.sin(h))}" x2="${X(x + 0.03 * Math.cos(h))}" y2="${Y(y + 0.03 * Math.sin(h))}"/>`;
    };
    $('#mw-view').innerHTML = `<svg viewBox="0 0 540 390" role="img" aria-label="The robot is at x ${(end.x * 100).toFixed(0)}, y ${(end.y * 100).toFixed(0)} cm after ${moves.length} moves">
      <line class="axis" x1="10" x2="530" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis" x1="${X(0)}" x2="${X(0)}" y1="10" y2="380"/>
      <rect class="box" x="${X(DOCK.x) - 7}" y="${Y(DOCK.y) - 7}" width="14" height="14"/><circle class="box" cx="${X(SIDE.x)}" cy="${Y(SIDE.y)}" r="8"/>
      <circle class="soft" cx="${X(end.x)}" cy="${Y(end.y)}" r="32"/>${wheel(1)}${wheel(-1)}
      <line class="line" x1="${X(end.x)}" y1="${Y(end.y)}" x2="${X(end.x + 0.075 * Math.cos(h))}" y2="${Y(end.y + 0.075 * Math.sin(h))}"/>
      <path class="line dash" d="${d}"/><circle class="fill-ink" cx="${X(end.x)}" cy="${Y(end.y)}" r="4"/>
      <text class="dim" x="530" y="18" text-anchor="end">square and circle: targets</text></svg>`;
  };
  const say = (bad: boolean, text: string) => {
    const out = $('#mw-status');
    out.textContent = text;
    out.className = `status ${bad ? 'bad' : 'good'}`;
  };
  const report = () => {
    const end = drive(moves).at(-1)!;
    const turned = (Math.atan2(Math.sin(end.heading), Math.cos(end.heading)) * 180) / Math.PI;
    return `At (${(end.x * 100).toFixed(1)}, ${(end.y * 100).toFixed(1)}) cm, turned ${turned.toFixed(0)}°. ${moves.length} of ${MOST} moves used.`;
  };
  for (const id of ['mw-l', 'mw-r', 'mw-t']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = $<HTMLInputElement>(`#${id}`).value; });
  onSeg($('#mw-rule'), (v) => { rule = v as Rule; });
  paint();
  say(false, 'At the start, facing right. Set two wheel speeds and a time.');
  const pass = missions(el, 'mov-wheels', tasks);
  $('#mw-go').addEventListener('click', () => {
    if (moves.length >= MOST) { say(true, `All ${MOST} moves are used. Press Start again.`); return; }
    const m: Move = { left: value('mw-l'), right: value('mw-r'), time: value('mw-t'), rule };
    moves = [...moves, m];
    paint();
    const [l, r] = limit(m.left, m.right, m.rule);
    const over = l !== m.left || r !== m.right;
    const R = radius(l, r);
    say(over, `${over ? `Over the limit: the wheels did ${l.toFixed(2)} and ${r.toFixed(2)} m/s. ` : ''}${Number.isFinite(R) ? `Turning radius ${Math.abs(R).toFixed(2)} m. ` : 'Straight. '}${report()}`);
    met({ moves }).forEach(pass);
  });
  $('#mw-back').addEventListener('click', () => { moves = []; paint(); say(false, 'Back at the start.'); });
}
