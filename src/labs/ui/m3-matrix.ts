import { html, onSeg, seg, slider } from '../dom';
import { F, SLANT, apply, det } from '../logic/m3-maths';
import { met, tasks, type Grid } from '../goals/m3-matrix';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('mm-shape', 'Start from', [['plain', 'Upright F'], ['slanted', 'Slanted F']], 'plain')}
    ${slider('mm-a', 'Top left, a', -2, 2, 0.5, 1)}${slider('mm-b', 'Top right, b', -2, 2, 0.5, 0)}${slider('mm-c', 'Bottom left, c', -2, 2, 0.5, 0)}${slider('mm-d', 'Bottom right, d', -2, 2, 0.5, 1)}
    <button class="btn small dark" type="button" id="mm-go">Apply the matrix</button>
    <div class="draw" id="mm-view"></div><p class="status" role="status" id="mm-status"></p>`);
  let shape: Grid['shape'] = 'plain';
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (): Grid => ({ a: num('#mm-a'), b: num('#mm-b'), c: num('#mm-c'), d: num('#mm-d'), shape });
  const paint = (s: Grid) => {
    const before = s.shape === 'plain' ? F : F.map((p) => apply(SLANT, p));
    const after = before.map((p) => apply(s, p));
    // 32 pixels a unit, drawn smaller only when the letter would leave the picture.
    const u = Math.min(32, 200 / Math.max(...[...before, ...after].flat().map(Math.abs)));
    const path = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${270 + x * u} ${210 - y * u}`).join('L')}Z`;
    $('#mm-view').innerHTML = `<svg viewBox="0 0 540 420" role="img" aria-label="The dashed letter is the start, the blue letter is the result">
      <line class="axis" x1="10" x2="530" y1="210" y2="210"/><line class="axis" x1="270" x2="270" y1="5" y2="415"/>
      <path class="line dash" d="${path(before)}"/><path class="accent" d="${path(after)}"/><circle class="fill-ink" cx="270" cy="210" r="4"/>
      <text class="dim" x="8" y="20">dashed: start</text><text class="dim" x="8" y="38">blue: after the matrix</text></svg>`;
    const flat = Math.abs(det(s)) < 1e-9;
    $('#mm-status').textContent = `Matrix rows (${s.a}, ${s.b}) and (${s.c}, ${s.d}). Areas are multiplied by ${Math.abs(det(s))}.${det(s) < -1e-9 ? ' The letter is flipped over.' : ''}${flat ? ' Everything is squashed flat, so no matrix can undo this.' : ''}`;
    $('#mm-status').className = `status ${flat ? 'bad' : ''}`;
  };
  for (const id of ['mm-a', 'mm-b', 'mm-c', 'mm-d']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  onSeg($('#mm-shape'), (v) => { shape = v as Grid['shape']; });
  paint(read());
  $('#mm-status').textContent = 'Set four numbers, then press the button.';
  const pass = missions(el, 'm3-matrix', tasks);
  $('#mm-go').addEventListener('click', () => { paint(read()); met(read()).forEach(pass); });
}
