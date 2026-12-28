import { html, onSeg, seg, slider } from '../dom';
import { length, rotate, sub } from '../logic/arm';
import { MARK, met, tasks, type Turned } from '../goals/arm-rotate';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ar-angle', 'Turn by (°)', -180, 180, 1, 0)}${slider('ar-bx', 'Point, along the link (cm)', -10, 10, 1, 10)}${slider('ar-by', 'Point, to the left of the link (cm)', -10, 10, 1, 0)}
    ${seg('ar-mode', 'Matrix', [['ok', 'Correct matrix'], ['wrong', 'Sine signs swapped']], 'ok')}
    <button class="btn small dark" type="button" id="ar-go">Turn the point</button>
    <div class="draw" id="ar-view"></div><p class="status" role="status" id="ar-status"></p>`);
  let wrong = false;
  const read = (): Turned => ({ angle: Number($<HTMLInputElement>('#ar-angle').value), bx: Number($<HTMLInputElement>('#ar-bx').value), by: Number($<HTMLInputElement>('#ar-by').value), wrong });
  const X = (x: number) => 270 + x * 10;
  const Y = (y: number) => 160 - y * 10;
  const paint = (s: Turned) => {
    const p = { x: s.bx, y: s.by };
    const right = rotate(s.angle, p), got = rotate(s.angle, p, s.wrong), end = rotate(s.angle, { x: 10, y: 0 });
    const miss = length(sub(got, right));
    $('#ar-view').innerHTML = `<svg viewBox="0 0 540 320" role="img" aria-label="The point lands at x ${got.x.toFixed(1)}, y ${got.y.toFixed(1)} cm">
      <line class="axis" x1="110" x2="430" y1="160" y2="160"/><line class="axis" x1="270" x2="270" y1="10" y2="310"/>
      <text class="dim" x="436" y="164">x</text><text class="dim" x="278" y="18">y</text>
      <circle class="axis dash" cx="270" cy="160" r="${length(p) * 10}"/>
      <line class="line" x1="270" y1="160" x2="${X(end.x)}" y2="${Y(end.y)}"/>
      <rect class="box" x="${X(MARK.x) - 6}" y="${Y(MARK.y) - 6}" width="12" height="12"/>
      ${s.wrong ? `<circle class="box" cx="${X(right.x)}" cy="${Y(right.y)}" r="7"/>` : ''}
      <circle class="fill-accent" cx="${X(got.x)}" cy="${Y(got.y)}" r="5"/>
      <text class="dim" x="6" y="20">line: the link</text><text class="dim" x="6" y="38">square: (6, 8)</text><text class="dim" x="6" y="56">dot: answer</text>${s.wrong ? '<text class="dim" x="6" y="74">ring: correct</text>' : ''}</svg>`;
    const out = $('#ar-status');
    out.textContent = `(${s.bx}, ${s.by}) on the link, turned ${s.angle}°, becomes (${got.x.toFixed(2)}, ${got.y.toFixed(2)}), still ${length(got).toFixed(2)} cm from the middle.${s.wrong ? ` It is ${miss.toFixed(2)} cm from the correct answer.` : ''}`;
    out.className = `status ${s.wrong && miss > 0.01 ? 'bad' : 'good'}`;
  };
  for (const id of ['ar-angle', 'ar-bx', 'ar-by']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  onSeg($('#ar-mode'), (v) => { wrong = v === 'wrong'; });
  paint(read());
  const pass = missions(el, 'arm-rotate', tasks);
  $('#ar-go').addEventListener('click', () => { paint(read()); met(read()).forEach(pass); });
}
