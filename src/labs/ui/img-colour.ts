import { html, onSeg, seg, slider } from '../dom';
import { CH, CW, room, track, type Bgr, type Room } from '../logic/img';
import { met, tasks } from '../goals/img-colour';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="ic-view"></div>
    ${seg('ic-lamp', 'Lamp colour', [['white', 'White lamp'], ['warm', 'Warm lamp'], ['cool', 'Cool lamp']], room.lamp)}
    ${slider('ic-bright', 'Light level', 0.2, 1.5, 0.1, room.bright)}${slider('ic-ball', 'Ball position (column)', 4, 27, 1, room.ball)}
    ${slider('ic-low', 'Lowest hue', 0, 40, 1, room.low)}${slider('ic-high', 'Highest hue', 0, 40, 1, room.high)}${slider('ic-vmin', 'Lowest value', 0, 250, 10, room.vmin)}
    <p class="status" role="status" id="ic-status"></p>`);
  const s: Room = { ...room };
  const S = 9;
  const paint = () => {
    const t = track(s);
    const panel = (dx: number, fill: (p: Bgr, x: number, y: number) => string) => t.image.map((line, y) => line.map((p, x) => `<rect x="${dx + x * S}" y="${y * S}" width="${S}" height="${S}" style="fill:${fill(p, x, y)}"/>`).join('')).join('');
    const right = CW * S + 16;
    const cross = t.x === null ? '' : `<path d="M${right + t.x * S - 6} ${t.y! * S + 4.5}h21 M${right + t.x * S + 4.5} ${t.y! * S - 6}v21" style="stroke:#3D3BF3;stroke-width:3;fill:none"/>`;
    $('#ic-view').innerHTML = `<svg viewBox="0 0 ${right + CW * S} ${CH * S}" role="img" aria-label="Left: the camera image with a box and a ball. Right: the mask.">
      ${panel(0, (p) => `rgb(${p[2]},${p[1]},${p[0]})`)}${panel(right, (_, x, y) => (t.mask[y]![x] ? '#fff' : '#000'))}${cross}</svg>`;
    const out = $('#ic-status');
    out.textContent = t.steer === null ? 'No white pixels: nothing is inside your colour bounds.'
      : `${t.onBall ? 'Largest region is the ball' : 'Largest region is NOT the ball'}. Centre at column ${t.x!.toFixed(1)}. Steering ${t.steer > 0 ? '+' : ''}${t.steer.toFixed(2)}.`;
    out.className = `status ${t.onBall ? 'good' : 'bad'}`;
  };
  onSeg($('#ic-lamp'), (v) => { s.lamp = v as Room['lamp']; paint(); });
  for (const key of ['bright', 'ball', 'low', 'high', 'vmin'] as const) {
    $<HTMLInputElement>(`#ic-${key}`).addEventListener('input', (e) => { s[key] = Number((e.target as HTMLInputElement).value); $(`#ic-${key}-out`).textContent = String(s[key]); paint(); });
  }
  paint();
  const pass = missions(el, 'img-colour', tasks);
  onAct(el, () => { const t = track(s); met({ lamp: s.lamp, bright: s.bright, ball: s.ball, onBall: t.onBall, steer: t.steer }).forEach(pass); });
}
